# Backend architecture: Firebase + Safepay

**This is the one authoritative description of the Dhulai backend.** It replaces the earlier plan (NestJS API, PostgreSQL + PostGIS, Prisma, Redis/BullMQ, Socket.IO, Docker, a separate API host, phone OTP and an unnamed card gateway). If any other file disagrees with this one, this file wins and the other file is a bug to fix. Owner decisions F1–F8 in `DECISIONS.md` (2026-12-21) adopted it.

Companion documents:

| Document                  | What it covers                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| `DATA_MODEL.md`           | Firestore collections, Realtime Database paths, Storage paths, the catalogue seed          |
| `AUTH_SPEC.md`            | Sign-up, sign-in, password reset, roles, permissions, sessions                             |
| `PAYMENTS_SAFEPAY.md`     | Safepay checkout, verification, webhooks, refunds, wallet, ledger, payouts, reconciliation |
| `BACKEND_API.md`          | Every Cloud Function: callable, HTTP, trigger, scheduled; roles, limits, tests             |
| `COSTS_AND_QUOTAS.md`     | Which services are free, which need Blaze, quotas, paid thresholds, estimates, budgets     |
| `DHULAI_MASTER_PROMPT.md` | §6 Phases 6–10: tasks and definitions of done                                              |

## 1. Principles

1. **Firebase first, Google Cloud second, third parties only where needed.** The only outside services are Safepay (payments), one email provider on its free tier (Brevo or Resend), and, optionally, Google Maps Platform within its free caps.
2. **The server is the only source of truth.** Apps read their own data directly from Firestore and Realtime Database, as Security Rules allow. Every write that matters goes through a Cloud Function: orders, money, status, roles, assignments, prices and approvals. Clients never write prices, totals, statuses, roles or balances.
3. **Screens do not change.** The apps keep the `@dhulai/api-client` hooks and the `@dhulai/contracts` Zod schemas. Only the transport underneath changes, from the MSW mock to Firebase. `@dhulai/mocks` stays as the test and offline-demo backend and is never deleted.
4. **Free first, ready to grow.** Development runs entirely on the Firebase Emulator Suite. Staging and production stay inside free allowances wherever they can. Nothing is designed in a way that has to be redone when usage grows; growing only raises the bill.
5. **Security by default.** Firestore, Realtime Database and Storage rules deny by default. App Check is enforced on every callable function and database. Secrets live in Secret Manager. An append-only audit log records every admin and money action.

## 2. System overview

```
 ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────────────────┐
 │ apps/customer│ │ apps/partner │ │ apps/admin   │ │ apps/web (Next.js 16)    │
 │ Expo + RN    │ │ riders +     │ │ operations   │ │ marketing · customer web │
 │ Firebase     │ │ laundries    │ │              │ │ /admin · Firebase JS SDK │
 └──────┬───────┘ └──────┬───────┘ └──────┬───────┘ └────────────┬─────────────┘
        │  @dhulai/api-client (same hooks; Firebase transport)    │
        ├── live reads ───────────────► Cloud Firestore (rules: own data only)
        ├── rider GPS · presence ─────► Realtime Database (rules: throttled, scoped)
        ├── commands (callable) ──────► Cloud Functions 2nd gen (TypeScript)
        └── uploads ──────────────────► Cloud Storage (rules: owner, type, size)
                                              │
 Cloud Functions ─► Firestore transactions · FCM push · email (Brevo/Resend)
                 ─► Safepay API (checkout, status, refund) ◄── Safepay webhooks (HTTPS)
                 ─► Secret Manager · Cloud Logging · Error Reporting
 Scheduled functions + Cloud Tasks queues ─► reconciliation, expiries, payouts, cleanup
 Firebase: Auth · App Check · Crashlytics · Analytics · Remote Config · Emulator Suite
```

## 3. Services and what each is used for

| Need                                                      | Service                                                                                              | Notes                                                                                                                                            |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Accounts and sessions                                     | **Firebase Authentication** (email/password provider + custom tokens)                                | No SMS provider. Email codes and mobile-number sign-in go through callable functions (`AUTH_SPEC.md`).                                           |
| Main database                                             | **Cloud Firestore** (Native mode), one `(default)` database per project                              | Transactions for money, slots and status changes. Denormalised read models keep reads low.                                                       |
| Rider live location, presence, chat typing                | **Firebase Realtime Database**                                                                       | Billed by storage and download, not per write, so frequent GPS updates are cheap. Rules throttle and scope them.                                 |
| Business logic and APIs                                   | **Cloud Functions for Firebase, 2nd gen, TypeScript**                                                | Callable functions (App Check enforced) for commands; HTTPS functions for Safepay webhooks; Firestore triggers for side effects.                 |
| Background and delayed jobs                               | **Cloud Tasks** (task-queue functions) and **Cloud Scheduler** (scheduled functions)                 | They replace Redis/BullMQ.                                                                                                                       |
| Files and images                                          | **Cloud Storage for Firebase**                                                                       | Public catalogue images; private uploads; private KYC; a function re-encodes images and strips EXIF/GPS.                                         |
| Push                                                      | **Firebase Cloud Messaging** (APNs key for iOS)                                                      | Replaces Expo Push Service.                                                                                                                      |
| In-app notifications                                      | Firestore `users/{uid}/notifications`                                                                | Written by functions; read live by the app.                                                                                                      |
| Bot and abuse protection                                  | **Firebase App Check**: Play Integrity (Android), App Attest (iOS), reCAPTCHA v3 (web)               | Enforced on callable functions, Firestore, Realtime Database and Storage.                                                                        |
| Product analytics                                         | **Google Analytics for Firebase**                                                                    | Replaces PostHog. No PII in events.                                                                                                              |
| Mobile crashes                                            | **Firebase Crashlytics**                                                                             | Replaces Sentry on mobile.                                                                                                                       |
| Server logs and errors                                    | **Cloud Logging** + **Error Reporting**                                                              | Structured JSON logs without PII, tokens, codes or card data.                                                                                    |
| Web client errors                                         | Error Reporting via a small logging callable, or Sentry's free tier                                  | Owner decision in Phase 10; Crashlytics does not cover the web.                                                                                  |
| Feature flags, force update, tunable limits               | **Firebase Remote Config**                                                                           | Replaces PostHog feature flags.                                                                                                                  |
| Secrets                                                   | **Google Cloud Secret Manager** (`defineSecret` in functions)                                        | Safepay keys, webhook secret, email API key, code-hashing pepper, field-encryption key.                                                          |
| Local development and tests                               | **Firebase Emulator Suite** (Auth, Firestore, Realtime Database, Functions, Storage, Pub/Sub, Tasks) | Project ID `demo-dhulai`: a `demo-` project can never touch real resources or cost money.                                                        |
| Web hosting (Next.js)                                     | **Firebase App Hosting** (recommended)                                                               | Vercel's free Hobby plan does not allow commercial use. Final choice: decision F7.                                                               |
| Payments                                                  | **Safepay** (third party)                                                                            | `PAYMENTS_SAFEPAY.md`.                                                                                                                           |
| Email (sign-up codes, admin codes, reset links, receipts) | **Brevo** or **Resend** free tier (third party)                                                      | Firebase cannot send custom-code emails on its own.                                                                                              |
| Maps, address search, routes                              | **Google Maps Platform** (optional; Google Cloud, needs billing)                                     | Native map display on mobile is free. Places, Geocoding and Routes stay within the monthly free caps, or are skipped (pin on map + area picker). |
| Reports (optional, later)                                 | **BigQuery** via the "Stream Firestore to BigQuery" extension                                        | Phase 10, only if Firestore aggregates are not enough.                                                                                           |
| Backups                                                   | Firestore **point-in-time recovery** + scheduled backups                                             | Enabled for production before launch; a small paid storage cost (`COSTS_AND_QUOTAS.md`).                                                         |

**Not used:** NestJS, Express servers, PostgreSQL, PostGIS, Prisma, Redis, BullMQ, Socket.IO, Docker, Railway/Render/Fly.io/AWS hosting, SMS OTP, Expo Push Service, PostHog, Sentry on mobile.

## 4. Environments and projects

| Environment | Firebase project              | Plan              | Data                                  | Who uses it                         |
| ----------- | ----------------------------- | ----------------- | ------------------------------------- | ----------------------------------- |
| development | `demo-dhulai` (emulator only) | none: local, free | Seed script; reset at will            | Developers, CI tests                |
| staging     | `dhulai-staging`              | Blaze + budget    | Seed + test accounts; Safepay sandbox | Owner testing, internal testers     |
| production  | `dhulai-prod`                 | Blaze + budget    | Real data; Safepay live               | Customers, partners, riders, admins |

- Each project has its own apps registered (bundle IDs `pk.dhulai.app[.staging]`, …), its own API keys, its own App Check settings, its own Secret Manager secrets, its own Safepay credentials (sandbox for staging, live for production) and its own budget alerts.
- Mobile builds pick the project from the EAS profile (`APP_ENV`). The web app picks it from the App Hosting environment.
- CI deploys to staging from `main` and to production from release tags, using GitHub Actions with Workload Identity Federation. No service-account JSON is stored anywhere.

**Regions (decision F5, measured in Phase 6 task 1).**

| Service                       | Choice                                                                                                                                                                                                                |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Firestore and Cloud Functions | Same region: `asia-south1` (Mumbai) or `me-central1` (Doha), whichever is faster from Lahore. The Firestore location can never change.                                                                                |
| Realtime Database             | `asia-southeast1` (Singapore). It is only offered in a few locations, and this is the nearest.                                                                                                                        |
| Default Storage bucket        | `us-central1`, which keeps the bucket's no-cost quota, or the Firestore region, which is billed from the first GB. Owner decision; see `COSTS_AND_QUOTAS.md`. Storage-triggered functions run in the bucket's region. |

## 5. How the apps talk to the backend

- `@dhulai/api-client` keeps its public surface: `createApiClient`, the TanStack Query hooks, `ApiError` and its codes. Phase 6 adds a **Firebase transport**:
  - Commands call callable functions (`httpsCallable`).
  - Reads use Firestore queries.
  - Live data (orders, tracking, chat, notifications) uses `onSnapshot` listeners that write into the Query cache.
- Errors: functions throw `HttpsError` with a `details` object of `{ code: ApiErrorCode, requestId }`. The transport turns it back into `ApiError`, so screens show the same messages as with the mock.
- **Mobile apps** use React Native Firebase: Auth, Firestore, Realtime Database, Functions, Storage, Messaging, App Check, Crashlytics, Analytics, Remote Config. The apps already use dev clients, so native modules are fine.
- **The website** uses the Firebase JS SDK. Customer and admin sessions sit in Firebase **HttpOnly session cookies** created by a Next.js route handler. The client SDK runs with in-memory persistence, so no token is stored in localStorage or IndexedDB (`AUTH_SPEC.md` §6).
- Each data area moves from the mock to Firebase in the phase that builds it. Until then that area keeps using `@dhulai/mocks`, controlled per environment by the existing `*_API_MOCKS` switch. Production builds contain no mock code by the end of Phase 10.

## 6. Domain modules (Cloud Functions codebase `apps/functions`)

| Module                   | Responsibilities                                                                                                                     | Phase |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| `auth`                   | Sign-up with emailed code, mobile-number sign-in, reset links, admin email codes, invites, custom claims, sessions, account deletion | 6     |
| `users`                  | Profiles, care profile, devices, account status                                                                                      | 6     |
| `catalog`                | Services, categories, items, images, published catalogue read model                                                                  | 6–7   |
| `zones`                  | Zone polygons (GeoJSON), point-in-zone checks, waitlist                                                                              | 7     |
| `addresses`              | Saved addresses, zone check, optional geocoding                                                                                      | 7     |
| `slots`                  | Slot templates, per-zone capacity, holds with expiry                                                                                 | 7     |
| `basket` and `pricing`   | Server-side pricing, promos, credit, Club benefits, express, fees                                                                    | 7     |
| `orders`                 | Checkout (idempotent), the state machine (§5.6), events, cancel, reschedule, delivery codes                                          | 7     |
| `quotes`                 | Custom pieces, photos, admin quotes, accept/decline                                                                                  | 7     |
| `promos` and `referrals` | Codes, limits, eligibility, abuse checks                                                                                             | 7     |
| `payments`               | Safepay trackers, checkout URLs, webhooks, status checks, refunds                                                                    | 8     |
| `wallet` and `ledger`    | Double-entry ledger, wallet top-up, pay, cashback, refunds to wallet                                                                 | 8     |
| `payouts`                | Rider earnings, partner payouts, cash deposits, approvals                                                                            | 8     |
| `club`                   | Plans, memberships, renewals                                                                                                         | 8     |
| `reconciliation`         | Daily Safepay vs ledger comparison, alerts                                                                                           | 8     |
| `notifications`          | FCM, in-app inbox, email workflows, preferences                                                                                      | 9     |
| `riders` and `kyc`       | Applications, KYC uploads, review, approve/decline/ban/restore                                                                       | 9     |
| `vendors`                | Laundry partner invites, staff, capacity, stages, mark done                                                                          | 9     |
| `dispatch`               | Rider tasks, manual and suggested assignment, reassignment                                                                           | 9     |
| `tracking`               | Shift state, tracking access grants, location retention                                                                              | 9     |
| `chat`                   | Message checks, push on new message, masked contact                                                                                  | 9     |
| `support`                | Tickets and claims, ratings, tips                                                                                                    | 9     |
| `admin`                  | Admin users, permissions, settings, audit log, dashboards, insights, exports                                                         | 10    |
| `ops`                    | Scheduled cleanup, daily stats, backups check                                                                                        | 6–10  |

Each module is a folder under `apps/functions/src/modules/<module>/` (see `CODE_STRUCTURE.md`). Functions are deployed in groups (`auth-*`, `orders-*`, …) so one module can be redeployed alone.

## 7. Security model (summary; full rules in `CLAUDE.md` §0.2)

- **Identity:** Firebase Auth ID tokens, checked by the Functions SDK on every callable function. App Check tokens are checked on every callable and on the databases.
- **Authorisation:**
  - Roles and permissions are custom claims: `role`, `perms`, `status`, `vendorId`, `sessionEpoch`.
  - Every function checks role, permission and ownership.
  - Security Rules repeat the same checks for direct reads.
  - A rules test suite runs every collection and path with the wrong role and with another user's IDs (the IDOR suite).
- **Revocation:**
  - A ban, role change, permission change or password change revokes refresh tokens and bumps `sessionEpoch`.
  - Rules compare the token's `sessionEpoch` with `users/{uid}.sessionEpoch`.
  - Functions verify ID tokens with the revocation check.
- **Money:**
  - Amounts are integer paisa, computed only in functions, inside Firestore transactions.
  - The ledger is append-only and double-entry.
  - Idempotency documents guard checkout, payments, refunds, top-ups, payouts and webhooks; their IDs are the keys.
- **Rate limiting** (no Redis):
  - App Check everywhere.
  - Firebase Auth's built-in protection on password sign-in.
  - Firestore counter documents with TTL, per uid, per IP hash and per identifier, on auth, promo, upload and search functions.
  - Realtime Database rules throttle GPS writes.
- **Files:**
  - Storage rules limit owner, content type and size.
  - A function checks magic bytes, re-encodes images and strips EXIF/GPS.
  - KYC files are private; admins read them through 5-minute signed URLs, and each access is audit-logged.
- **Sensitive fields:** CNIC numbers and payout accounts are encrypted in functions with a key from Secret Manager, and masked in responses.
- **Transport:**
  - All Firebase endpoints and the Safepay webhook are HTTPS only.
  - The web app keeps CSP, HSTS and the other security headers.
  - No cleartext traffic in release builds.
- **Audit:** `auditLogs` is written only by functions and can never be updated or deleted. Each entry records actor, action, before/after, IP hash and time.

## 8. Performance and cost rules

1. **Read models over fan-out reads.**
   - The catalogue is one `catalog/published` document, rebuilt when an admin saves a change and cached on the device.
   - Dashboards read `stats/*` documents maintained by functions, plus Firestore `count()`/`sum()` aggregation queries.
2. **Listen only where live matters:** active orders, tracking, chat and the notification badge. Everything else is a one-time read cached by TanStack Query and the Firestore offline cache.
3. **Bounded queries:** every list uses `limit()` and cursor pagination. Indexes live in `firebase/firestore.indexes.json`.
4. **GPS budget:**
   - Riders write their location only while online.
   - On an active pickup or delivery leg: every 15 s or 50 m, whichever comes later.
   - Online but idle: every 2 minutes.
   - Never in the background when offline.
   - Realtime Database rules reject writes closer together than 10 s.
5. **Functions sized small:**
   - 256 MiB memory and minimum instances 0 by default.
   - Concurrency is used, so one instance serves many requests.
   - `minInstances: 1` only for `orders-checkout` in production, and only once traffic justifies it (`COSTS_AND_QUOTAS.md`).
6. **No continuous jobs.**
   - Scheduled jobs: daily reconciliation, daily stats, and an hourly sweep for expired slot holds and pending sign-ups, unless Firestore TTL policies cover it.
   - Everything else is event-driven or a one-off Cloud Task.
7. **Images:** catalogue photos are resized to fixed widths when uploaded, served from Storage with long cache headers, and cached by `expo-image` and Next's image loader.

## 9. What changes in the repository (applied in Phase 6, not before)

- **Add:**
  - `apps/functions` (Cloud Functions codebase)
  - `firebase.json`, `.firebaserc`
  - `firebase/` folder with `firestore.rules`, `firestore.indexes.json`, `database.rules.json`, `storage.rules`, `remoteconfig.template.json`
  - rules tests
  - `scripts/seed/` (catalogue and Lahore seed from `@dhulai/mocks`)
- **Remove:** the Phase 1 NestJS placeholder `apps/api`, after owner approval in Phase 6 task 2, with its CI build step and the `nestjs` tsconfig preset.
- **Change:**
  - `@dhulai/api-client` gains the Firebase transport.
  - Each app's `.env.example` and Zod env schema gain the Firebase config and drop `*_API_URL` once nothing uses it.
- **Keep:** every screen, component, route, the contracts and every mock file (`packages/mocks` stays as the test backend and the offline demo). Also keep the three service options **Laundry, Dry Cleaning and Ironing** (the `ServiceKey` values `laundry`, `dry_cleaning`, `ironing`), the Express 24 h option, and the Men / Women / Household categories, exactly as the apps show them today.
