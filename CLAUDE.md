# CLAUDE.md

Guidance for Claude Code (and any engineer) working in this repository. The full brief is `DHULAI_MASTER_PROMPT.md`; the rules below are copied from its section 0 and apply in every phase.

## Repo map

```
apps/customer   Expo app, customer (pk.dhulai.app)              pnpm --filter @dhulai/customer dev
apps/partner    Expo app, riders + laundry partners              pnpm --filter @dhulai/partner dev
apps/admin      Expo app, operations                             pnpm --filter @dhulai/admin dev
apps/web        Next.js: marketing, customer web, /admin         http://localhost:3000
apps/api        Phase 1 NestJS placeholder; replaced by apps/functions in Phase 6  http://localhost:4000/health
packages/tokens      design tokens (+ generated css/theme.css)
packages/config      tsconfig bases, ESLint (feature boundaries), Prettier, Tailwind presets
packages/contracts   enums, Zod schemas, state machines
packages/utils       paisa money, PKR, +92 phones, CNIC, Asia/Karachi dates
packages/ui, ui-web  design systems (React Native, web)
packages/api-client  typed client + TanStack Query hooks (mock now, Firebase transport from Phase 6)
packages/mocks       MSW mock API + Lahore seed (tests, offline demo, source of the Firestore seed)
packages/i18n        strings and formatters
design/              prototype (source of truth for looks), screen sheets, brand sources
docs/                BACKEND_ARCHITECTURE (authoritative backend: Firebase + Safepay), AUTH_SPEC,
                     PAYMENTS_SAFEPAY, DATA_MODEL, BACKEND_API, COSTS_AND_QUOTAS, ARCHITECTURE,
                     CODE_STRUCTURE, DECISIONS, SECURITY_NOTES, screenshots
scripts/brand/       brand asset generator (pnpm brand:assets)
```

## Commands

- `pnpm install` then `pnpm dev`: every app (Metro on 8081/8082/8083, web 3000, placeholder API 4000 until Phase 6).
- From Phase 6: `pnpm emulators` (Firebase Emulator Suite, project `demo-dhulai`, no cost) and `pnpm seed`.
- `pnpm lint` · `pnpm typecheck` · `pnpm test` · `pnpm build` · `pnpm format`.
- `pnpm run doctor`: expo-doctor for the three Expo apps. (Plain `pnpm doctor` runs pnpm's own check.)
- Expo native packages: `cd apps/<app> && npx expo install <pkg>`.
- Before adding or upgrading anything, check the latest stable version and ask the owner (rule 0.1.4).

## Current phase

Phases 1, 3, 4 and 5 are done (Phase 2 leftovers deferred). The backend for Phases 6–10 is **Firebase + Safepay**, described in `docs/BACKEND_ARCHITECTURE.md`. That file wins over any other text about the backend. No NestJS, Express server, PostgreSQL, Prisma, Redis or Docker backend. Phase 6 has not started. Do not start a phase without the owner's explicit go-ahead (§0.0).

---

## 0. Your role and working rules

You are a senior full-stack engineer and UI engineer building **Dhulai** from A to Z: three mobile apps (iOS + Android), one website with a customer web app and an admin web panel, and a secure backend. You work inside this repository.

**Standing rules (apply in every phase):**

1. **Design is the source of truth.** Match `design/prototype/index.html` and `design/screens/` screen by screen: layout, copy, colours, spacing, glass effect, motion, light and dark mode. When the prototype and this file disagree on behaviour, this file wins; on looks, the prototype wins. If something is unclear, ask before guessing.
2. **Everything up to date.** Before installing anything, check the latest stable version (`npm view <pkg> version`, official docs). Use current majors only. At the time of writing: Expo SDK 58 (React Native 0.88, React 19.x), Next.js 16.x, Firebase JS SDK 12 / React Native Firebase / firebase-functions (current majors), TypeScript 6. If newer stable versions exist when you run, use them. Never use deprecated packages. For Expo apps always install native packages with `npx expo install`.
3. **TypeScript strict everywhere.** No `any` without a comment explaining why. Shared types come from `packages/contracts`.
4. **UI first, backend later.** Phases 1–5 build all UI against a typed mock API. Phases 6–10 build the real backend and swap mocks for real calls **without changing screen code** (only the data layer changes).
5. **Security by default.** HTTPS only, no secrets in git (server secrets in Google Cloud Secret Manager), server-side pricing, codes checked only on the server, tokens in secure storage, role checks in every function and Security Rule, audit logs for admin actions. The old app had all of these wrong; do not repeat any of them.
6. **No leftovers.** No names of the legacy app or its old company anywhere — names, bundle IDs, strings, comments, file names. (The exact names are listed in `DHULAI_MASTER_PROMPT.md` §0 rule 6; they are not repeated here so the leftover check stays clean.)
7. **Small, reviewable commits** with Conventional Commit messages (`feat(customer): basket screen`). Never commit `.env` files, keystores, service-account JSON or API keys.
8. **Accessibility:** every touch target ≥ 44 pt, text contrast ≥ 4.5:1 in both themes, screen-reader labels on icon buttons, support Reduce Motion and Dynamic Type / font scaling.
9. **Performance:** 60 fps animations on mid-range Android (test on a ~Rs 40k phone class device or emulator profile), list virtualisation (FlashList), image caching (expo-image), lazy routes.
10. **Professional folder structure:** follow section 3.1 for every file you create, so the code is easy to review and edit by hand or by tools.
11. **End every phase with a report:** what was built, what's left, how to run it, screenshots or a short screen recording list, known issues, and the exact next step.

### 0.0 Phase gate — always ask permission before the next phase

1. Work on **one phase at a time**. When a phase is finished, stop completely and post the phase report (section 8).
2. End the report with exactly this question: **"Phase N is complete. Do I have your permission to start Phase N+1?"**
3. **Do not start, plan in code, scaffold or install anything for the next phase** until the owner replies with a clear go-ahead (for example "Go ahead", "Yes, start Phase N+1"). Silence, "ok", "thanks" or feedback on the report is **not** permission.
4. If the owner asks for fixes, do only those fixes inside the current phase, then ask for permission again.
5. If a phase cannot be completed (blocked by a missing account, key or decision), stop, explain the blocker and ask how to proceed — do not skip ahead.

### 0.1 Stay on task — do not change what you were not asked to change

This project goes to real customers, riders and money in Pakistan. Mistakes cost real money and trust. Work like a careful senior engineer on a production system:

1. **Only touch what the current task needs.** Do not refactor, rename, re-format, re-style, move files, upgrade packages or "improve" code outside the task — even if you think it is better. If you see something worth changing, write it under "Suggestions" in the phase report and leave it alone.
2. **Never change finished, approved work** (earlier phases, design tokens, screens, API contracts, database schema) unless the task says so. If a change is truly required, stop, explain why, show exactly what will change, and wait for approval.
3. **Do not change the design.** No new colours, fonts, spacing, layouts, copy or features that are not in the prototype or this file.
4. **Do not swap the stack or add libraries** without asking. Prefer what is already installed.
5. **No guessing.** If a requirement, API, or provider behaviour is unclear, read the official docs or ask. Never invent endpoints, fields or config values. Never leave silent `TODO`s — list every open item in the report.
6. **Finish properly before moving on.** No half-built screens, placeholder logic in production paths, commented-out code, `console.log` leftovers, skipped tests or `@ts-ignore` to "make it pass".
7. **Verify every change before saying it is done:** typecheck, lint, tests, and run the affected app/endpoint. Report the real results, including failures. Never claim something works that you have not run.
8. **Keep diffs small and explain them.** For each task: what changed, which files, why, and how it was tested.
9. **Data changes only through reviewed, versioned migration scripts** (`apps/functions/migrations/`, run once per environment and recorded in Firestore), never by hand in the console. Changes are additive first (new field, backfill, then switch readers), always reversible, and fields or collections holding data are never dropped or renamed without a written migration plan approved by the owner. Security Rules and indexes change only through `firebase/` files in git.
10. **Never run destructive commands** (`rm -rf`, `git push --force`, deleting Firestore collections or Storage files, `firebase firestore:delete`, deleting Firebase projects or other cloud resources, rotating live secrets) against anything except your local dev environment, and only when the task needs it.

---

## 0.2 Security and API standards (mandatory, production-grade)

Treat every function, database path and storage path as public and every client (app, web, rider phone) as untrusted. The server (Cloud Functions + Security Rules) is the only source of truth. The backend is **Firebase + Safepay** (`docs/BACKEND_ARCHITECTURE.md`). Where Firebase works differently from a classic API server, the rule below says how the same protection is achieved. The items marked **(F6)** are deliberate differences approved with the architecture (`docs/DECISIONS.md` F6).

**Authentication & sessions** (detail: `docs/AUTH_SPEC.md`)

- **Firebase Authentication** holds every account.
  - Customers, riders and laundry partners sign in with email or mobile number + password (A1). Sign-in never sends a code.
  - Sign-up emails a 6-digit code (A2). Forgot password emails a single-use 30-minute link (A3).
  - **No SMS, no phone OTP.**
  - Admins sign in with an invited email + a one-time code (O3–O6).
- **One-time codes and reset tokens** are generated and checked **only in Cloud Functions**, and never returned in any response or log.
  - Stored as an HMAC hash.
  - Sign-up codes expire after 10 minutes, admin codes after 5, reset links after 30.
  - At most 5 attempts per code, a 60 s resend cooldown.
  - Per-email, per-number, per-IP and per-device limits; lockout after 5 failed sign-ins for 15 minutes (A4).
- **Tokens:** Firebase ID tokens (RS256, `aud`/`iss`/`exp` checked by the Firebase SDKs) and Firebase-managed refresh tokens.
  - **(F6)** ID tokens last 1 hour, not 15 minutes, and refresh tokens are not rotated per use. Firebase does not offer either.
  - Compensating controls: refresh-token revocation plus a `sessionEpoch` check on ban, role or permission change, password change and sign-out; `verifyIdToken(…, checkRevoked)` on sensitive functions; App Check on every call.
- **Admins:**
  - Shorter sessions: 8 h on web, 12 h on mobile.
  - **Re-authentication** with a fresh email code (within 10 minutes) for sensitive actions: refunds, bans, payouts, permission changes, settings.
- **Where tokens live:**
  - Mobile: the platform's secure storage through React Native Firebase (Keychain / Keystore). Never MMKV or AsyncStorage.
  - Web: Firebase **session cookies** (`HttpOnly; Secure; SameSite=Strict`) with an Origin check and a CSRF token, and the client SDK in memory. **Never localStorage or IndexedDB.**
- **Sessions:** log out everywhere, a device list per user, and revocation on ban, role change or password change. **(F6)** Firebase revokes all of a user's refresh tokens at once, so signing one device out signs out all of them.

**Authorisation (every function and every rules path, no exceptions)**

- **Default deny.**
  - Security Rules for Firestore, Realtime Database and Storage start with `allow read, write: if false`, and only open the paths listed in `docs/DATA_MODEL.md`.
  - Every callable function runs an auth guard unless it is explicitly marked public.
- **Role + permission check and ownership check on every resource:**
  - customer → own orders, addresses, wallet
  - rider → only assigned tasks
  - laundry partner → only their own shop's orders
  - admin → per permission
- **Roles live in custom claims** set only by functions, and are mirrored in `users/{uid}`.
- **IDOR test suite:** an automated test tries every function and every rules path with the wrong role and with another user's IDs (`@firebase/rules-unit-testing` + function tests on the Emulator Suite).
- **IDs:** non-guessable (Firebase uid, UUIDv7) in URLs and document IDs. Human order numbers (e.g. `DH-10482`) are display only.
- **Rider status:** banned, declined or pending riders cannot use rider functions, read tasks or write locations. This is checked in functions, in Security Rules and in Realtime Database rules.

**Input, output and data**

- **Validation:** every callable input, webhook body and client-written document is validated with Zod schemas from `packages/contracts` (functions) and with field whitelists and type and size checks (rules).
  - Unknown fields are rejected.
  - Strings, arrays, numbers and page sizes have limits.
- **Responses** are parsed with response schemas. They never contain password data, codes, tokens, internal notes, other users' phone numbers or KYC URLs (except 5-minute signed URLs to authorised admins).
- **Money:**
  - Integer paisa.
  - All totals, fees, discounts, wallet balances, commissions and payouts are computed in Cloud Functions inside **Firestore transactions**.
  - Client-sent prices are ignored, and Security Rules block client writes to money documents.
- **Idempotency:** idempotency keys are required on checkout, payments, refunds, top-ups, payouts and webhook handling. An `idempotency/{key}` or `webhookEvents/{evt}` document is created with `create()`, which works as the unique constraint against double charges and double payouts.
- **Order and status changes** go only through the state machine service in functions, inside a Firestore transaction that re-reads the order. Clients can never write `status`.
- **Database access:** Firestore SDK queries only, never queries assembled from strings. Every list query has a `limit()`.
- **Sensitive fields** (CNIC number, payout accounts):
  - Encrypted in functions with AES-256-GCM, using a key held in Secret Manager (or Cloud KMS if the owner chooses).
  - Uniqueness through an HMAC index.
  - Masked in the UI (`35202-*****67-1`).
- **Contact between customers and riders:** phone numbers are masked, and chat goes through Firestore under rules and a server trigger.

**Payments & webhooks** (detail: `docs/PAYMENTS_SAFEPAY.md`)

- **Safepay** is the gateway. Only its documented APIs and official SDK are used. Undocumented capabilities are open questions, not code.
- **Cards:** never handle raw card numbers. Safepay hosted checkout only; mobile uses a WebView, since Safepay has no native SDK.
- **Webhooks:**
  - HMAC-SHA512 signature verified on the raw body with the endpoint secret.
  - Dedupe on the event ID, and an age check on the event.
  - An IP allow-list only if Safepay documents one.
- **A payment is marked paid only** after a verified webhook **and** a server-to-server status check, or the status check alone when no webhook arrives. **Never from the app's redirect.**
- **Daily reconciliation:** a scheduled function compares Safepay's records with the ledger and alerts on any difference.
- **Secrets:** Safepay credentials and the webhook secret live **only in Google Cloud Secret Manager**.

**Files & KYC**

- **Uploads:** Firebase Storage with rules that limit owner, content type and size (no signed upload URLs needed).
  - A Storage-triggered function checks magic bytes, re-encodes images, strips EXIF/GPS, moves the clean file and deletes the raw upload.
  - A malware-scan hook sits in the same function.
- **KYC:**
  - Path with no client read.
  - Admins get signed read URLs (5 minutes or less) from a function, and each access is logged in the audit log.
  - Retention and deletion policy, run by a scheduled function.

**Transport, headers and abuse**

- **Transport:**
  - HTTPS everywhere (Firebase endpoints are HTTPS only; HSTS on the website), TLS 1.2+.
  - No HTTP fallback in the apps: no cleartext traffic on Android, ATS on iOS. The local emulators are the only exception, in development builds.
- **Web:**
  - Security headers and a CSP on the website (Next.js headers).
  - Callable functions accept only their own origins (CORS allow-list on any `onRequest` function).
  - Request IDs on every function call.
- **Rate limiting** (no Redis), stricter on auth, codes, promo redemption, search and uploads:
  - **App Check enforced** on all callable functions, Firestore, Realtime Database and Storage: Play Integrity, App Attest, reCAPTCHA v3 on web.
  - Per-user, per-IP-hash and per-identifier counters in Firestore with TTL.
  - Firebase Auth's own abuse protection.
- **Web forms:** bot protection through App Check's reCAPTCHA on the web forms that call functions.
- **Promo and referral abuse checks:** install ID, phone, address and payment method.
- **Real time:**
  - Firestore listeners and Realtime Database paths are protected by rules evaluated on every read, so there is no socket to authenticate.
  - Rider GPS writes are throttled by Realtime Database rules and by the app.
  - Order status is never written by clients.

**Secrets, logging and operations**

- **Secrets:**
  - Server secrets only in **Google Cloud Secret Manager** (`defineSecret`); build-time values in EAS secrets and App Hosting env.
  - Validated at start-up, with separate projects and keys per environment.
  - Firebase web/app config is public by design and is protected by rules and App Check, not secrecy.
  - Google API keys restricted by bundle ID, SHA-1, domain and API.
  - Secret scanning in CI (gitleaks) blocks commits.
- **Logs:** structured logs in Cloud Logging without PII, codes, tokens or card data. Error Reporting and Crashlytics for errors.
- **Audit log:** append-only (`auditLogs`, written only by functions; rules forbid update and delete) for every admin and money action: who, what, before and after, IP hash, time.
- **Dependencies:** audit in CI (fail on high/critical), Renovate for updates, lockfile committed.
- **Backups:** Firestore point-in-time recovery + scheduled backups in production, and a tested restore into staging before launch.

**API design standards** (detail: `docs/BACKEND_API.md`)

- **Client commands are Firebase callable functions**, named `<module>-<verb><Noun>`, with request and response schemas from `packages/contracts`. Reads that need no logic come straight from Firestore under rules.
  - `@dhulai/api-client` is the only code that knows this. Screens use its hooks.
  - **(F6)** This replaces REST `/v1` + OpenAPI: the Zod contracts are the single typed definition, and the client is typed from them.
- **Lists:** cursor pagination, with whitelisted filters and sort orders.
- **Errors:** one format. `HttpsError` with `details: { code, requestId }` maps to `{ error: { code, message, details?, requestId } }` in the client. Correct Firebase error codes; no stack traces in production.
- **What every function ships with:**
  - Zod validation
  - App Check
  - Auth guard
  - Permission + ownership check
  - Rate limit
  - Unit + emulator tests: happy path, validation error, unauthenticated, wrong role, another user's resource
- **External providers** (Safepay, email, Maps): timeouts, retries with backoff and a circuit breaker, with graceful messages to users.

A phase that adds or changes functions, rules or webhooks is **not done** until:

- the security tests for them pass on the Emulator Suite
- the phase report includes an endpoint table: function, kind, roles allowed, rate limit, tests
