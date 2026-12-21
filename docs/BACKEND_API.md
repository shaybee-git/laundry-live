# Backend API (Cloud Functions)

Part of the backend architecture (`BACKEND_ARCHITECTURE.md`). This replaces the earlier REST `/v1` + OpenAPI design.

## 1. Conventions

- **Kinds of function:**
  - **Callable** (`onCall`) for every client command. They are called through `@dhulai/api-client`, never directly from screens.
  - **HTTPS** (`onRequest`) only for third parties: the Safepay webhook and health.
  - **Triggers** (Firestore, Storage, Auth blocking) for side effects.
  - **Scheduled** and **task-queue** functions for jobs.
- **Names:** `<module>-<verb><Noun>`, for example `orders-checkout`. Grouped exports let one module deploy alone: `firebase deploy --only functions:orders`.
- **Region:** the Firestore region (decision F5) for all functions except Storage triggers, which run in the bucket's region.
- **Validation:**
  - Every input is parsed with the request schema from `packages/contracts`, with unknown keys rejected (`strictObject`).
  - Every output is parsed with the response schema before it is returned, so no field leaks.
- **Errors:** `HttpsError(code, message, {code: ApiErrorCode, requestId})`.
  - One `ApiErrorCode` list in contracts. The transport maps it back to `ApiError`.
  - No stack traces leave the server.
  - Each request has an ID (from the client or generated), which is logged and returned.
- **Required for every callable:**
  - App Check enforced
  - Auth guard (or explicitly `public`)
  - Role, permission and ownership check
  - Rate limit
  - Zod in/out
  - Unit and emulator tests: happy path, validation error, unauthenticated, wrong role, another user's resource
- **Versioning:** contracts are additive. A breaking change gets a new function name (`orders-checkoutV2`) while old app versions are supported. Remote Config `min_app_version` forces updates when needed.
- **External calls** (Safepay, email, Maps):
  - Timeout of 8 s
  - Up to 2 retries with backoff, only on safe or idempotent calls
  - A simple circuit breaker kept per instance plus a Firestore flag, so repeated failures fail fast with a friendly message
- **Typed client:** `@dhulai/api-client` maps each existing `routes.ts` entry to a callable name or a Firestore read. The route table stays the single list of operations, so the screens do not change.

## 2. Function list by phase

The lists below are the planned surface. Each phase report includes the final endpoint table (function, kind, roles, rate limit, tests).

### Phase 6: auth, users, roles, catalogue read

| Function                                                                               | Kind              | Roles                        | Rate limit (initial)                   |
| -------------------------------------------------------------------------------------- | ----------------- | ---------------------------- | -------------------------------------- |
| `auth-startSignUp`, `auth-resendSignUpCode`, `auth-verifySignUp`                       | callable          | public                       | 5/h per email, 20/h per IP             |
| `auth-signInWithPhone`                                                                 | callable          | public                       | 10/15 min per number, 30/15 min per IP |
| `auth-requestPasswordReset`, `auth-resetPassword`                                      | callable          | public                       | 3/h per email, 20/h per IP             |
| `auth-adminStartSignIn`, `auth-adminVerifySignIn`                                      | callable          | public (invited emails only) | 5/h per email, 20/h per IP             |
| `auth-beforeSignIn`                                                                    | Auth blocking     | n/a                          | n/a                                    |
| `auth-signOut`, `auth-deleteAccount`                                                   | callable          | signed in                    | 10/h per user                          |
| `users-updateProfile`, `users-registerDevice`                                          | callable          | signed in (own)              | 30/h per user                          |
| `admin-inviteAdmin`, `admin-setPermissions`, `admin-setMainAdmin`, `admin-removeAdmin` | callable          | main admin, re-auth          | 20/h per admin                         |
| `catalog-rebuildPublished`                                                             | Firestore trigger | n/a                          | n/a                                    |
| `ops-health`                                                                           | HTTPS             | public                       | Hosting cache                          |

### Phase 7: core business

| Function                                                                                  | Kind               | Roles                                         |
| ----------------------------------------------------------------------------------------- | ------------------ | --------------------------------------------- |
| `catalog-upsertItem`, `catalog-setVisibility`, `catalog-processImage` (Storage trigger)   | callable / trigger | admin `catalog`                               |
| `zones-checkPoint`, `zones-joinWaitlist`, `zones-upsertZone`                              | callable           | public / signed in / admin `settings`         |
| `addresses-onWrite` (zone check)                                                          | trigger            | n/a                                           |
| `slots-list`, `slots-hold`, `slots-release`, `slots-upsertTemplate`                       | callable           | signed in / admin `settings`                  |
| `basket-quote` (server pricing), `basket-applyPromo`                                      | callable           | customer                                      |
| `customPieces-create`, `customPieces-sendQuote`, `customPieces-respond`                   | callable           | customer / admin `catalog` / customer         |
| `orders-checkout` (idempotent), `orders-cancel`, `orders-reschedule`, `orders-transition` | callable           | customer / admin `orders` / per state machine |
| `promos-upsert`, `referrals-redeem`                                                       | callable           | admin `promotions` / customer                 |

### Phase 8: payments and finance

| Function                                                                           | Kind                 | Roles                    |
| ---------------------------------------------------------------------------------- | -------------------- | ------------------------ |
| `payments-createCheckout` (used by `orders-checkout` and wallet top-up)            | internal + callable  | customer                 |
| `payments-webhook`                                                                 | HTTPS                | Safepay (HMAC)           |
| `payments-checkStatus` (task queue)                                                | task                 | n/a                      |
| `payments-refund`                                                                  | callable             | admin `finance`, re-auth |
| `wallet-topUp`, `wallet-setAutoTopUp`                                              | callable             | customer                 |
| `club-join`, `club-cancel`                                                         | callable             | customer                 |
| `payouts-generateStatements` (scheduled), `payouts-markPaid`, `cash-markDeposited` | scheduled / callable | admin `finance`, re-auth |
| `finance-reconcileDaily` (scheduled 02:00 PKT)                                     | scheduled            | n/a                      |

### Phase 9: notifications and real-time operations

| Function                                                                                                                                | Kind               | Roles                                    |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ---------------------------------------- |
| `notify-onOrderEvent`, `notify-send` (FCM + inbox + email templates)                                                                    | trigger / internal | n/a                                      |
| `riders-submitApplication`, `riders-review` (approve, decline, ban, restore), `kyc-getSignedUrl`                                        | callable           | rider / admin `riders` (re-auth for ban) |
| `vendors-invite`, `vendors-acceptInvite`, `vendors-manageStaff`, `vendors-advanceStage`, `vendors-markDone`                             | callable           | admin `partners` / vendor staff          |
| `dispatch-assign`, `dispatch-suggest`, `dispatch-autoAssignAll`, `dispatch-reassign`                                                    | callable           | admin `orders`                           |
| `riders-setOnline`, `tasks-arrive`, `tasks-pickupCheckIn`, `tasks-dropAtLaundry`, `tasks-collect`, `tasks-deliver` (delivery code, COD) | callable           | rider (active, assigned)                 |
| `tracking-grantOnAssign`, `tracking-revokeOnDeliver`                                                                                    | trigger            | n/a                                      |
| `chat-onMessage` (validate, push)                                                                                                       | trigger            | n/a                                      |
| `support-createTicket`, `support-resolve`, `ratings-submit` (tips)                                                                      | callable           | customer / admin / customer              |

### Phase 10: admin, analytics, operations

| Function                                                       | Kind                | Roles                     |
| -------------------------------------------------------------- | ------------------- | ------------------------- |
| `stats-onOrderWrite`, `stats-dailyRollup` (scheduled)          | trigger / scheduled | n/a                       |
| `admin-insights`, `admin-exportCsv`                            | callable            | admin per permission      |
| `settings-update`, `content-update`, `appVersions-update`      | callable            | admin `settings`, re-auth |
| `ops-weeklyCleanup` (retention: KYC, GPS samples, raw uploads) | scheduled           | n/a                       |
