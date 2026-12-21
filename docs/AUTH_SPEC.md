# Authentication and authorisation (Firebase)

Part of the backend architecture (`BACKEND_ARCHITECTURE.md`). It covers owner decisions A1–A5 (customers and partners) and O3–O6 (admins). Contracts: `packages/contracts/src/api/auth.ts` and `partner.ts`. They do not change; the Firebase transport implements them.

## 1. Accounts and identity

- **Firebase Authentication** is the identity store.
  - Customers, riders and laundry-partner staff use the **email/password provider**.
  - Admins use **custom tokens** minted by a function after an email code.
- **One Firebase user = one person.** `users/{uid}` holds:
  - `role`: `customer` | `rider` | `vendor` | `admin`
  - `status`: `active` | `banned` | `pending` | `declined`
  - `phone` (E.164), `email`
  - `sessionEpoch`, `createdAt`
- **Custom claims** (set only by functions, at most 1000 bytes) mirror what rules need: `role`, `status`, `perms` (admin permission keys), `main` (main admin), `vendorId`, `sessionEpoch`.
- **Uniqueness.**
  - Email: unique in Firebase Auth.
  - Mobile number: a `phoneIndex/{e164}` document holds the uid. It is created in the same transaction that creates the account, so two sign-ups with one number cannot both succeed.
  - Email and number are normalised first (`Email` and `PkPhone` schemas).
- **IDs:**
  - Firebase uids for users.
  - UUIDv7 for orders and other documents shown in URLs.
  - `DH-xxxxx` order numbers are display only (P2).

## 2. Customer and rider sign-up (A2)

Firebase cannot send a 6-digit email code by itself, so sign-up is two callable functions.

1. **`auth-startSignUp {phone, email, password, role}`** (`role` is `customer` or `rider`).
   - Validates with `SignUp`.
   - Checks `phoneIndex` and the Auth user list. If the number or email is taken, it returns `PHONE_TAKEN` / `EMAIL_TAKEN` (409), as the mock does.
   - Rate-limits per IP hash and per email.
   - Generates a 6-digit code with `crypto.randomInt`.
   - Stores `pendingSignUps/{sha256(email)}`: HMAC-SHA256 of the code (pepper from Secret Manager), `phone`, `role`, `attempts: 0`, `resendAt`, `expiresAt` (+10 min; Firestore TTL deletes it).
   - Emails the code through Brevo or Resend.
   - **The password is checked but never stored here.**
   - Returns `OtpRequested {expiresInSeconds, resendInSeconds}`.
2. **`auth-resendSignUpCode {email}`**: 60 s cooldown, at most 5 sends an hour, and a new code replaces the old one.
3. **`auth-verifySignUp {email, code, password}`**: the client still has the password from step 1 in memory.
   - Constant-time compare.
   - 5 wrong attempts delete the pending sign-up.
   - On success, in one transaction:
     - create `phoneIndex/{phone}` (fails if taken)
     - create `users/{uid}`
     - create the Auth user with `emailVerified: true` and the password (Firebase stores it hashed with its scrypt variant)
     - set the custom claims
     - delete the pending document
   - If Auth creation fails after the index write, the transaction is compensated: the index is removed.
   - Returns a **custom token**; the client calls `signInWithCustomToken`. The response matches `Session` for the screens.
   - Riders get `status: pending` and see the approval screen (§5.2).

**Contract note.** `VerifySignUp` today is `{email, code}`. Phase 6 adds `password` to the request on the client side only (the screen already holds it). The response contract does not change. This is the one contract addition auth needs, and it is listed for owner approval in the Phase 6 report.

## 3. Sign-in (A1, A4)

- **Email + password:** `signInWithEmailAndPassword` from the Firebase SDK, so no function runs.
- **Mobile number + password:** callable **`auth-signInWithPhone {phone, password}`**.
  1. Looks up `phoneIndex`.
  2. Verifies the password against Firebase Auth with the Identity Toolkit REST `signInWithPassword` call, using the project's own API key from the server.
  3. On success, returns a custom token.
  - A wrong number and a wrong password return the same `INVALID_CREDENTIALS`.
- **Lockout (A4):** `authFailures/{sha256(identifier)}` counts misses in functions. 5 misses lock for 15 minutes (TTL document), on top of Firebase Auth's own throttling.
  - The email path goes through the SDK, so a `beforeUserSignedIn` blocking function enforces the lock and the `status` check there.
  - **Blocking functions need Firebase Authentication with Identity Platform** (free up to its MAU allowance; see `COSTS_AND_QUOTAS.md`).
- **Banned or declined accounts:**
  - `beforeUserSignedIn` refuses banned users.
  - Declined riders can still sign in to see the decline reason and update documents (§5.2).
- **Email enumeration protection** is turned on in Firebase Auth.

## 4. Password reset (A3)

Firebase's own reset links (`generatePasswordResetLink`) expire after **1 hour**, and that cannot be shortened. A3 asks for 30 minutes and single use, and the current `ResetToken` contract is a 32–128 character URL-safe token. The plan therefore uses **Dhulai's own reset token**, which keeps the contract unchanged:

- **`auth-requestPasswordReset {email}`**:
  - Always returns `ResetLinkSent {expiresInMinutes: 30}`.
  - Only if the account exists, it creates 32 random bytes (base64url) and stores `passwordResets/{sha256(token)}` with `uid` and `expiresAt` (+30 min, TTL).
  - It emails `https://dhulai.pk/reset-password?token=…`. The link opens the app through a Universal or App Link, otherwise the website.
  - Rate-limited per email and per IP.
- **`auth-resetPassword {token, password}`**:
  - Looks up the hash and deletes the document in the same transaction, so a token works once.
  - Sets the password with Admin SDK `updateUser(uid, {password})`.
  - Unknown or expired tokens return `RESET_LINK_INVALID`.
- **After a reset:**
  - refresh tokens are revoked (`revokeRefreshTokens`)
  - `sessionEpoch` is bumped
  - a "your password was changed" email is sent

(Decision F3 confirms this choice over Firebase's built-in 1-hour links.)

## 5. Admins (O3–O6)

- **Invite only (O4):**
  - `adminInvites/{sha256(email)}` is created by a main admin through **`admin-inviteAdmin`** (audited).
  - The first main admin is seeded from an env variable by the seed script.
- **Sign-in (O3):**
  - **`auth-adminStartSignIn {email}`** sends a 6-digit code, only if invited or already an admin. The response is the same either way.
  - Codes are hashed, expire after 5 minutes, allow 5 attempts, have a 60 s resend cooldown, and are rate-limited per email and IP.
  - **`auth-adminVerifySignIn {email, code}`** returns a custom token with claims `role: admin`, `perms`, `main`.
  - No admin passwords and no TOTP, as decided in O3.
- **Re-authentication for sensitive actions** (refunds, bans, payouts, permission changes, settings):
  - These functions require `auth_time` within the last 10 minutes.
  - Otherwise they fail with `REAUTH_REQUIRED`, and the panel asks for a fresh email code.
- **At most 2 main admins, at least 1 (O5):** enforced in a transaction on `adminRoster/main`.
- **Permissions (O6, W10):**
  - `perms` claim keys: orders, riders, customers, catalog, finance, promotions, partners, settings, and so on.
  - Changing them revokes refresh tokens and bumps `sessionEpoch`.
- **Session length:** admin web session cookies last 8 hours. Admin mobile signs the admin out after 12 hours (forced re-sign-in in the app).

## 6. Sessions and tokens

| Client                   | How the session is kept                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| iOS / Android apps       | React Native Firebase keeps the refresh token in the iOS Keychain / Android Keystore-backed storage. ID tokens last 1 hour and refresh automatically. Nothing is stored in MMKV or AsyncStorage.                                                                                                                                                                                                                                                                                              |
| Web (customer and admin) | After sign-in, the browser sends the ID token once to a Next.js route handler, `POST /api/session`, which creates a Firebase **session cookie** (`HttpOnly; Secure; SameSite=Strict`, 14 days for customers, 8 hours for admins). The handler checks Origin, needs a CSRF token and uses App Check. The client SDK uses **in-memory persistence**: on each page load, `/api/session/token` turns the cookie into a short-lived custom token. No token ever sits in localStorage or IndexedDB. |

- **Sign out:** `auth-signOut` revokes refresh tokens. The web route handler also clears the cookie.
- **"Log out everywhere"** is the same call.
- **Session list per user:** `users/{uid}/devices/{installId}` records platform, app version, last seen and FCM token. Removing a device unregisters its push token. Firebase refresh tokens cannot be revoked one device at a time, so "sign out this device" revokes all of them and the other devices sign in again. This is a **documented deviation** (§0.2).
- **Revocation** on ban, role change, permission change or password change:
  - `revokeRefreshTokens(uid)` plus `sessionEpoch++`
  - Functions call `verifyIdToken(token, true)` on sensitive paths
  - Rules check `request.auth.token.sessionEpoch == get(/users/$(uid)).data.sessionEpoch` on user-owned writes
- **Account deletion** (store requirement): `auth-deleteAccount` re-checks the password or code, anonymises orders kept for finance records, deletes personal documents and Storage files, deletes the Auth user, and writes an audit entry.

## 7. Authorisation

- **Callable functions:** every handler starts with a guard, `requireAuth(ctx, {roles, perms, status})`, then an ownership check against the loaded document. App Check is enforced (`enforceAppCheck: true`), and the ID token is checked by the SDK.
- **Security Rules (direct reads):**
  - Customers read their own `users`, `addresses`, `orders` (where `customerId == uid`), `wallet`, `ledger` entries and `notifications`.
  - Riders read tasks assigned to them and the orders behind them (limited fields through a `riderView` sub-document), and only while `status == active`.
  - Vendor staff read orders where `vendorId == token.vendorId`, through a `vendorView` sub-document. It holds the customer's first name only.
  - Admins read collections their `perms` allow.
  - **No client writes** to orders, payments, wallets, ledger, payouts, catalog, settings, users' role or status fields, or audit logs. Writes the client may make:
    - its own profile fields (whitelisted keys)
    - care profile, addresses (zone check happens in a trigger)
    - notification read flags
    - chat messages (validated by rules and a trigger)
    - rider location in Realtime Database
- **Realtime Database rules:**
  - `/riderLocations/{uid}`: writable only by that rider while the claim `status == 'active'` and they are online, with a 10 s minimum spacing on `ts`.
  - Readable by the customer of an active order assigned to that rider (via `/trackingAccess/{riderUid}/{customerUid}`, written by functions) and by admins with `orders`/`dispatch` permission.
- **IDOR suite:** `@firebase/rules-unit-testing` tests for every collection and path with each role and with another user's IDs, plus function tests with wrong roles and foreign IDs. They run against the emulators in CI.

## 8. Mapping to current contracts and routes

| Contract (unchanged)             | Firebase implementation                                       |
| -------------------------------- | ------------------------------------------------------------- |
| `signUp` / partner `signUp`      | `auth-startSignUp` (role from the app)                        |
| `resendSignUpCode`               | `auth-resendSignUpCode`                                       |
| `verifySignUp`                   | `auth-verifySignUp` → custom token → `signInWithCustomToken`  |
| `signIn` (identifier = email)    | SDK `signInWithEmailAndPassword` + `beforeUserSignedIn`       |
| `signIn` (identifier = phone)    | `auth-signInWithPhone` → custom token                         |
| `forgotPassword`                 | `auth-requestPasswordReset`                                   |
| `resetPassword`                  | `auth-resetPassword` (own single-use 30-minute token)         |
| `signOut`                        | `auth-signOut` + SDK `signOut`                                |
| admin `requestOtp` / `verifyOtp` | `auth-adminStartSignIn` / `auth-adminVerifySignIn`            |
| `Session`                        | Built by the transport from the Firebase user + `users/{uid}` |
