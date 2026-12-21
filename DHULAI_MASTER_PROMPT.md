# DHULAI — Master build prompt for Claude Code

> **How to use this file**
> 1. Put this file in the root of the repo `shaybee-git/laundry-live` as `DHULAI_MASTER_PROMPT.md`.
> 2. Put the design reference files in the repo:
>    - `design/prototype/index.html` — the interactive Dhulai prototype (open it in a browser; switch Customer / Partner / Admin / Website, Light / Dark, "All screens" and "UI kit").
>    - `design/screens/*.jpg` — the screen sheets (customer, partner, admin, web, UI kit; light and dark).
> 3. In VS Code, open Claude Code and send: **"Read DHULAI_MASTER_PROMPT.md completely, then do Phase 1. Stop at the end of the phase and give me the phase report."**
> 4. At the end of each phase Claude Code stops and asks: *"Phase N is complete. Do I have your permission to start Phase N+1?"* Review, commit, then reply **"Go ahead with Phase N+1."**
>
> Do one phase per session. Never start the next phase until the current one passes its "Definition of done".

---

## 0. Your role and working rules

You are a senior full-stack engineer and UI engineer building **Dhulai** from A to Z: three mobile apps (iOS + Android), one website with a customer web app and an admin web panel, and a secure backend. You work inside this repository.

**Standing rules (apply in every phase):**

1. **Design is the source of truth.** Match `design/prototype/index.html` and `design/screens/` screen by screen: layout, copy, colours, spacing, glass effect, motion, light and dark mode. When the prototype and this file disagree on behaviour, this file wins; on looks, the prototype wins. If something is unclear, ask before guessing.
2. **Everything up to date.** Before installing anything, check the latest stable version (`npm view <pkg> version`, official docs). Use current majors only. At the time of writing: Expo SDK 58 (React Native 0.88, React 19.x), Next.js 16.x, Firebase JS SDK 12 / React Native Firebase / firebase-functions (current majors), TypeScript 6. If newer stable versions exist when you run, use them. Never use deprecated packages. For Expo apps always install native packages with `npx expo install`.
3. **TypeScript strict everywhere.** No `any` without a comment explaining why. Shared types come from `packages/contracts`.
4. **UI first, backend later.** Phases 1–5 build all UI against a typed mock API. Phases 6–10 build the real backend and swap mocks for real calls **without changing screen code** (only the data layer changes).
5. **Security by default.** HTTPS only, no secrets in git (server secrets in Google Cloud Secret Manager), server-side pricing, codes checked only on the server, tokens in secure storage, role checks in every function and Security Rule, audit logs for admin actions. The old app had all of these wrong; do not repeat any of them.
6. **No leftovers.** No "Skoon", "skoon_pk", "Rith", "rith_laundry" anywhere — names, bundle IDs, strings, comments, file names.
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

---

## 1. Product summary

**Dhulai** ("Dhulai, ab asaan.") is a laundry pickup and delivery service launching in **Lahore, Pakistan**.
Customers book Laundry (wash & fold), Dry Cleaning and Ironing, priced **per piece**. A rider picks the clothes up in a 2-hour slot, drops them at a partner laundry, the laundry processes them and marks them ready, a rider collects and delivers them back. Customers pay by card, wallet, JazzCash, Easypaisa, Apple Pay / Google Pay or cash on delivery (online methods through Safepay, each shown once Safepay confirms it for our account), and follow everything live.

**Market defaults**
- Country Pakistan, city Lahore (multi-city ready: city → zones → areas).
- Currency PKR, shown as `Rs 1,250` (no decimals in UI; store amounts as integer paisa in the database).
- Timezone `Asia/Karachi`; all dates stored in UTC.
- Phone numbers in E.164 (`+923001234567`), shown as `0300 123 4567`.
- Languages: English (default) and Urdu (full RTL layout).
- Launch zones (seed data): Gulberg, DHA, Johar Town, Model Town, Cantt, Garden Town, Faisal Town, Bahria Town.

**Brand**
- Name: Dhulai. Tagline: "Dhulai, ab asaan."
- Logo: the hanger mark (navy hook + swoosh) + "Dhulai" wordmark. App icon: white hanger on electric-blue rounded square; alternate: navy hanger on white.
- Illustrations: blue polo shirt with orbit ring and sparkles; stacked blue/white towels with a green leaf.

---

## 2. Tech stack (decided)

| Layer | Choice |
|---|---|
| Monorepo | pnpm workspaces + Turborepo |
| Language | TypeScript (strict) |
| Mobile apps | Expo (latest SDK), Expo Router, New Architecture, Hermes |
| Mobile UI | Own design system in `packages/ui` built on NativeWind (Tailwind for RN) + React Native Reusables primitives; `expo-blur` + `react-native-reanimated` (v4) + `react-native-gesture-handler`; `@shopify/react-native-skia` for charts, route drawing and the glass "lens"; `expo-image`; `@shopify/flash-list` |
| Mobile data | TanStack Query + `@dhulai/api-client` (Firebase transport from Phase 6); Zustand for small local UI state; MMKV for non-sensitive cache; React Native Firebase (Auth, Firestore, Realtime Database, Functions, Storage, Messaging, App Check, Crashlytics, Analytics, Remote Config) — auth tokens in the platform keychain/keystore through it |
| Mobile platform | `expo-notifications`, `expo-location` (+ background location for riders), `expo-camera`, `expo-image-picker`, `expo-local-authentication`, `expo-haptics`, `expo-localization`, `expo-updates` |
| Maps | Stylised prototype maps until the owner approves Google Maps (P1, F2). Then `react-native-maps` (Google provider) on mobile and `@vis.gl/react-google-maps` on web; Places Autocomplete (Pakistan), Geocoding and Routes only within the monthly free allowances |
| Web | Next.js (App Router, Server Components, latest), Tailwind CSS (latest), shadcn/ui + Radix primitives themed to Dhulai, Motion (framer-motion successor), Lenis + GSAP ScrollTrigger on the marketing pages only, Tremor (or Recharts) for admin charts, next-intl for EN/UR |
| Validation / contracts | Zod schemas in `packages/contracts`, shared by apps, Cloud Functions and the seed; callable request/response schemas are the typed API definition (no OpenAPI) |
| Backend | **Firebase** (`docs/BACKEND_ARCHITECTURE.md`): Cloud Functions for Firebase 2nd gen in TypeScript (`apps/functions`) — callable functions, Safepay webhook, Firestore/Storage/Auth triggers, scheduled and task-queue functions. No NestJS, Express server, Docker or separate API host |
| Database | Cloud Firestore (Native mode) for all business data, with transactions for money, slots and status; Firebase Realtime Database for rider live location, presence and typing. No PostgreSQL, PostGIS or Prisma |
| Jobs | Cloud Tasks (task-queue functions) and Cloud Scheduler (scheduled functions); Firestore TTL policies for expiring data. No Redis or BullMQ |
| Realtime | Firestore listeners (orders, chat, notifications) and Realtime Database (rider GPS), protected by Security Rules. No Socket.IO |
| Files | Cloud Storage for Firebase: public catalogue images (resized WebP), private uploads, private KYC with 5-minute signed read URLs from a function |
| Auth | Firebase Authentication: email or mobile number + password for customers, riders and laundry partners (sign-up email code, reset link; A1–A5); invited admins with an emailed one-time code (O3–O6); roles and permissions in custom claims; App Check on every call |
| SMS / OTP | **None.** No SMS or phone OTP anywhere (A1). Codes and reset links go by email |
| Payments | **Safepay** (`docs/PAYMENTS_SAFEPAY.md`): hosted checkout (WebView on mobile), webhooks verified with HMAC, server-to-server status checks, refunds through the official SDK; Dhulai Wallet and Cash on delivery internal. JazzCash, Easypaisa, Apple Pay and Google Pay only where Safepay confirms support |
| Identity check | Manual review by admins at launch; an adapter for a CNIC / face-match provider only if the owner picks one `[VERIFICATION PROVIDER]` |
| Push | Firebase Cloud Messaging (APNs key for iOS) + in-app inbox in Firestore |
| Email | Brevo or Resend free tier (sign-up codes, admin codes, reset links, receipts, alerts) |
| Analytics | Google Analytics for Firebase (product analytics) + Firebase Remote Config (feature flags, force update) |
| Errors / monitoring | Firebase Crashlytics (mobile), Cloud Logging + Error Reporting (functions, web server), Cloud Monitoring alerts and uptime checks |
| Testing | Vitest (packages, web, functions unit), Jest + React Native Testing Library (mobile), Playwright (web E2E), Maestro (mobile E2E), Firebase Emulator Suite + `@firebase/rules-unit-testing` (functions, rules, IDOR suite), MSW (mock API in Phases 1–5 and in tests) |
| Tooling | ESLint (flat config) + Prettier, Husky + lint-staged, commitlint, Changesets, Renovate |
| CI/CD | GitHub Actions (deploys with Workload Identity Federation); EAS Build / Submit / Update for mobile; Firebase App Hosting for the Next.js website (F7); Firebase CLI deploys for functions, rules, indexes and Remote Config; projects `demo-dhulai` (emulators), `dhulai-staging`, `dhulai-prod` |
| Docs | `README.md`, `docs/` (architecture, runbooks), Storybook for the UI kit |

If you believe any choice is wrong or outdated when you run, stop and explain with evidence before changing it. The backend choice (Firebase + Safepay) is final as of 2026-12-21 (`docs/DECISIONS.md` F1–F8); `docs/BACKEND_ARCHITECTURE.md` is the authoritative description.

---

## 3. Repository structure (target)

```
laundry-live/                      (repo; product name Dhulai)
├─ apps/
│  ├─ customer/        Expo app  · bundle id pk.dhulai.app         · name "Dhulai"
│  ├─ partner/         Expo app  · bundle id pk.dhulai.partner     · name "Dhulai Partner"   (riders + laundry partners)
│  ├─ admin/           Expo app  · bundle id pk.dhulai.admin       · name "Dhulai Admin"
│  ├─ web/             Next.js   · dhulai.pk (marketing + customer web) and /admin (admin panel) — or admin.dhulai.pk via middleware
│  └─ functions/       Cloud Functions for Firebase (TypeScript) · callable functions, Safepay webhook, triggers, jobs
├─ packages/
│  ├─ tokens/          design tokens (colours, type, radius, spacing, shadows, motion, glass) → exported for NativeWind and Tailwind
│  ├─ ui/              React Native design system (glass components, light/dark)
│  ├─ ui-web/          Web design system (shadcn-based, same tokens)
│  ├─ contracts/       Zod schemas + TS types for every entity and endpoint, enums, order state machine
│  ├─ api-client/      typed client (Firebase transport, typed by contracts) + TanStack Query hooks
│  ├─ mocks/           MSW handlers + realistic Lahore seed data (Phases 1–5, tests, offline demo; source of the Firestore catalogue seed)
│  ├─ i18n/            EN + UR strings, number/date/currency formatters (PKR, Asia/Karachi)
│  ├─ utils/           shared helpers (phone, CNIC, money in paisa, dates)
│  └─ config/          tsconfig, eslint, prettier, tailwind presets
├─ design/
│  ├─ prototype/index.html
│  └─ screens/*.jpg
├─ firebase/           firestore.rules · firestore.indexes.json · database.rules.json · storage.rules · remoteconfig.template.json
├─ scripts/seed/       Firestore seed (imports @dhulai/mocks) + verification
├─ docs/
├─ .github/workflows/
├─ firebase.json · .firebaserc · turbo.json · pnpm-workspace.yaml · package.json · README.md · CLAUDE.md
```

Bundle IDs above are proposals; confirm with the owner in Phase 1 (they may want to keep the old Android package for the Play listing — see Phase 10).

### 3.1 Professional code organisation (mandatory)
The code must be easy for a human to read, review and edit by hand, and easy for tools and AI to change safely. Follow this structure exactly; document it in `docs/CODE_STRUCTURE.md` and keep it up to date.

**General rules**
- **Feature-based structure:** code is grouped by feature (orders, basket, tracking, riders…), not by file type across the whole app. Everything for one feature lives together.
- **One responsibility per file.** Soft limit ~250 lines per file and ~50 lines per function; split when bigger.
- **Clear layers, one direction of imports:** `app (routes/screens) → features → shared (components, hooks, lib) → packages`. Features never import from other features' internals — only from their `index.ts` public API. Enforce with ESLint (`import/no-restricted-paths` or `eslint-plugin-boundaries`).
- **No business logic in screens/components.** Screens compose UI; logic lives in hooks/services; API calls only in `api/` files using `packages/api-client`.
- **Naming conventions:** folders and files `kebab-case` (`order-card.tsx`), React components `PascalCase`, hooks `useSomething` in `use-something.ts`, constants `UPPER_SNAKE_CASE`, types/interfaces `PascalCase`, Cloud Functions files `checkout.callable.ts`, `orders.service.ts`, `orders.repository.ts`, `safepay.webhook.ts`. Tests next to the file: `order-card.test.tsx`; emulator and rules tests in `apps/functions/test/`.
- **Path aliases** (`@/features/...`, `@dhulai/ui`, `@dhulai/contracts`) instead of long `../../../` imports.
- **No magic values:** colours, spacing, routes, query keys, storage keys, limits and copy come from tokens, constants and i18n files.
- **Comments explain "why", not "what".** Public functions, services and complex hooks get short TSDoc. Every package and app has its own `README.md` (purpose, scripts, folder map).
- **Formatting and linting are automatic** (Prettier + ESLint on save, in pre-commit and in CI) so manual and automated edits always produce the same style. `.editorconfig` and `.vscode/settings.json` + recommended extensions committed.
- **Barrel files only at feature/package boundaries** (`index.ts`), not in every folder.

**Expo apps (`apps/customer`, `apps/partner`, `apps/admin`)**
```
apps/customer/
├─ app/                      Expo Router routes only (thin files that render feature screens)
│  ├─ (auth)/  (tabs)/  order/[id].tsx  _layout.tsx
├─ src/
│  ├─ features/
│  │  ├─ basket/
│  │  │  ├─ components/      basket-item-row.tsx, bill-summary.tsx
│  │  │  ├─ hooks/           use-basket.ts
│  │  │  ├─ api/             basket.api.ts (query/mutation hooks)
│  │  │  ├─ screens/         basket-screen.tsx
│  │  │  ├─ utils/           (feature-only helpers)
│  │  │  ├─ types.ts
│  │  │  └─ index.ts         public API of the feature
│  │  ├─ auth/ home/ catalog/ custom-item/ checkout/ slots/ address/ payment/
│  │  ├─ tracking/ chat/ orders/ club/ wallet/ account/ notifications/ help/
│  ├─ components/            app-wide shared UI that is not in packages/ui
│  ├─ hooks/                 app-wide hooks
│  ├─ lib/                   api setup, query client, storage, analytics, crashlytics
│  ├─ providers/             theme, i18n, query, auth providers
│  ├─ constants/             routes, query keys, config
│  └─ types/
├─ assets/  (fonts, images, icons)
├─ app.config.ts  eas.json  tsconfig.json  README.md
```
Partner app features: `auth/ registration/ approval-status/ rider-tasks/ navigation/ pickup/ delivery/ earnings/ vendor-orders/ vendor-payouts/ profile/`. Admin app features mirror the admin modules below.

**Next.js (`apps/web`)**
```
apps/web/src/
├─ app/
│  ├─ (marketing)/           home, services, pricing, partner pages, legal
│  ├─ (customer)/            account, orders, checkout, track/[id]
│  ├─ admin/                 overview, orders, dispatch, riders, partners, catalog, finance, customers, promotions, settings, audit
│  ├─ api/                   only route handlers that must live on web (e.g. revalidate)
│  └─ layout.tsx  globals.css
├─ features/                 same feature-folder pattern as mobile (components/ hooks/ api/ server/ types.ts index.ts)
├─ components/  lib/  providers/  constants/  i18n/  middleware.ts
```
Server-only code in `server/` folders with `import "server-only"`; client components marked `"use client"` and kept small.

**Cloud Functions (`apps/functions`)**
```
apps/functions/
├─ src/
│  ├─ index.ts               exports function groups (auth, users, catalog, orders, payments …)
│  ├─ config/                params and secrets (defineString / defineSecret), region, env check
│  ├─ common/                guards (auth, role, permission, ownership), rate limit, idempotency,
│  │                         errors (HttpsError mapping), logger, request id, zod helpers
│  ├─ infrastructure/        firestore, rtdb, storage, fcm, email (Brevo/Resend), safepay (official SDK), crypto, maps
│  ├─ modules/
│  │  ├─ orders/
│  │  │  ├─ checkout.callable.ts      thin: validate → guard → service
│  │  │  ├─ transition.callable.ts
│  │  │  ├─ orders.service.ts         business rules
│  │  │  ├─ orders.repository.ts      Firestore reads/writes and transactions
│  │  │  ├─ orders.state-machine.ts   uses the machine from packages/contracts
│  │  │  ├─ on-order-write.trigger.ts
│  │  │  └─ orders.service.test.ts
│  │  ├─ auth/ users/ catalog/ zones/ addresses/ slots/ basket/ pricing/ quotes/ promos/ referrals/
│  │  ├─ payments/ wallet/ ledger/ payouts/ club/ reconciliation/ notifications/ riders/ kyc/
│  │  ├─ vendors/ dispatch/ tracking/ chat/ support/ admin/ stats/ ops/
├─ test/                     emulator e2e, security (IDOR / wrong role) suites, factories
└─ README.md
firebase/                    rules for Firestore, Realtime Database, Storage + their tests; indexes
```
Callable / HTTPS / trigger files = transport only (validate, guard, call the service); service = business rules; repository = Firestore access; every external provider sits behind an interface in `infrastructure/`.

**Packages:** each has `src/`, `index.ts`, `README.md`, tests, and its own `package.json` with `exports`. No package imports from an app.

The structure is part of the "Definition of done" for every phase: new code that breaks these rules must be fixed before the phase report.

---

## 4. Design system (from the prototype "UI kit" tab)

**Colours (brand)**
- Electric Blue `#315CF5` — primary actions, links, live states, selected items
- Navy Blue `#172554` — text, dark surfaces, brand mark
- Ice Blue `#EAF1FF` — app background (light), tints
- White `#FFFFFF` — glass highlights, cards
- Slate `#64748B` — secondary text, icons

**Status colours** (always with a dot + label, never colour alone): Success `#16A34A` / bg `#DCF5E6`; Warning `#D97706` / bg `#FEF3C7`; Danger `#DC2626` / bg `#FEE2E2`; Info / Sky `#0EA5E9` / bg `#E0F2FE`. Dark-mode variants: translucent tints with light text (see prototype).

**Themes:** Light (ice-blue field) and Dark (deep navy `#0B1533` field). User can pick Light / Dark / System in every app (Account → Appearance in customer app, Profile in partner app, top bar in admin app and admin web, button on the website). Persist per device. Animate the switch (cross-fade).

**Glass recipe**
- Card: blur 24, saturate 170%, white 52% (dark: white 7%), 1 px rim white 70% (dark: 12%), inset top highlight, soft navy shadow.
- Sheet: blur 30, white 72% (dark: navy 74%).
- Tab bar: floating capsule, blur 26, sliding glass "lens" indicator with spring.
- Background: drifting electric-blue / sky / light-blue light blobs (slow 16 s loop; static when Reduce Motion is on).
- Mobile: `expo-blur` BlurView + border + highlight; fallback to solid translucent fill on Android devices where blur is slow (detect and degrade).

**Type:** Outfit (display, numbers, buttons) + Inter (body). Scale: Display 44/700, Title 34/700, Heading 21/600, Label 17/600, Body 15/400, Caption 13/500. Tabular figures for prices. Urdu: Noto Nastaliq Urdu, ~1.15× size, RTL.

**Shape & spacing:** radius 10 (chips) / 16 (inputs) / 24 (cards) / 32–40 (sheets); 4-pt spacing; screen gutter 20.

**Motion (Reanimated 4 / Motion on web):**
- Press: scale 0.965, 140 ms, light haptic.
- Springs for tabs, segmented controls, steppers (overshoot ~1.4, ~450 ms).
- Screen push/pop: glass blur-in from 1.06 scale (420 ms).
- "Add" morphs into a stepper; a dot flies along an arc into the basket dock (650 ms); counts bump.
- Large title collapses into a frosted header on scroll; hero art parallax.
- Live tracking: rider marker glides between GPS fixes; ETA counts down; route drawn with Skia path trim.
- Order placed: check draws itself + confetti + success haptic.
- Charts draw in; numbers count up.

**Components to build (both `packages/ui` and `packages/ui-web`):** Button (primary, secondary, ghost, small, loading), IconButton, Chip, Pill/StatusBadge, SegmentedControl (sliding indicator), Toggle, Radio, Stepper + AddButton morph, TextField (with icon, prefix +92, error), OTP input (auto-fill), Card, ListRow, BottomSheet, Toast, PushBanner (in-app), TabBar (glass capsule with badge), BasketDock, Header (large title collapsing), MapView wrapper, RiderMarker, Timeline, ProgressBar, Charts (line/area, bars, donut, funnel, h-bars), Avatar, EmptyState, Skeleton, KeypadCode (delivery code), SlideToConfirm, FileUpload / CameraCapture (selfie oval, CNIC frame), Illustrations (shirt, towels), Icon set (1.8 px rounded stroke, 24 px grid — use Lucide where it matches, custom SVGs for garment icons).

---

## 5. Complete feature spec (build all of it)

### 5.1 Customer app (`apps/customer`) — 27 screens + sheets
1. **Onboarding** — 3-slide swipe carousel (auto-advance, spring dots): "Dhulai, ab asaan." / "Pick a slot. We do the rest." / "Pay your way."; Get started; Look around first (guest browsing).
2. **Sign in / Sign up** — sign in with email or mobile number + password (no code); sign up with mobile number, email and password; forgot password sends an email reset link (A1–A4); Continue with Apple / Google ("coming soon", P7).
3. **Verify email** — the 6-digit code emailed at sign-up only (iOS one-time-code auto-fill), resend timer, verified state. Never sent by SMS.
4. **Home** — pickup address selector, theme button, notifications bell (badge), greeting, hero card with shirt illustration (parallax) + Book a pickup, live order strip (opens tracking), services grid (Laundry, Dry Clean, Ironing, Express), Dhulai Club banner, "Our promise" horizontal cards, Repeat last order, in-app push banner when the rider is near.
5. **Notifications** — All / Orders / Offers filter, unread dots, mark all read, tap → deep link.
6. **Snap to quote** — camera viewfinder, scan line, detection boxes pop in, found items list with estimate, Add all to basket. (Phase 3: simulated. Later: optional ML/vision provider only with owner approval; until then the admin confirms.)
7. **Service & items** — service chips (Laundry / Dry Cleaning / Ironing), category segment (Men / Women / Household), item cards with icon/photo, price per piece, Add → stepper morph, fly-to-basket, basket dock with live count and total; bottom card "Can't find your item? Add a custom piece".
8. **Custom piece** — name, service, fabric chips, photos (multiple), quantity, details/care notes, typical price range; added to basket as "Quote pending"; admin sends a quote; customer gets a push and accepts in the basket before checkout.
9. **Basket** — grouped by service, inline steppers, custom items with quote status, promo row (opens Offers sheet), pickup & delivery slot row, address row, "Care for this order" chips, bill breakdown (subtotal, pickup & delivery fee, express, promo, credit), total, Continue to payment.
10. **Offers sheet** — enter code, available coupons with "Best value" tag, not-eligible state, one code per order.
11. **Pickup & delivery slots** — day chips (next 6 days), 2-hour slot grid with live capacity (Full / 2 left / Popular), Express 24 h toggle, computed delivery date.
12. **Address on map** — draggable map with fixed centre pin (lifts while dragging), search (Places, Pakistan only), use my location, saved place chips (Home / Office / custom), house/flat, landmark, rider note; zone check ("We don't serve this area yet" + waitlist).
13. **Payment** — referral credit toggle, saved cards, Dhulai Wallet, JazzCash, Easypaisa, Apple Pay (iOS) / Google Pay (Android), Cash on delivery, add card; Pay button with processing state. Online methods go through Safepay; the server sends the list, so a method Safepay has not confirmed is simply not shown.
14. **Add card** — live card preview, flips on CVV focus, brand detection, save card toggle, 3-D Secure handling. From Phase 8 card entry happens only on Safepay's hosted checkout (WebView on mobile); the app never sees card numbers.
15. **Order placed** — check draw, confetti, summary (pickup, delivery, paid, saved), Track my order.
16. **Live tracking** — full map, route, animated rider, home pin, ETA countdown, 5-step status bar, rider card (call masked number, chat), 4-digit delivery code, "arrived" push; iOS Live Activity + Android ongoing notification (Phase 9).
17. **Live chat** — with rider (and support), masked numbers, typing indicator, quick replies, read receipts, image messages.
18. **My orders** — Active / Past, progress bars, reorder, rate.
19. **Order detail** — timeline, items, bill, receipt PDF/share, Reschedule, Get help, Report an issue, Cancel (rules: free until rider en route).
20. **Report an issue** — type (missing, damaged, stain, late), item, photos, description → ticket with number and SLA.
21. **Rate & tip** — stars, compliments chips, tip (Rs 50 / 100 / 200 / other; 100% to rider).
22. **Dhulai Club** — membership hero, benefits (free pickups, 10% off, priority slots, damage cover), Monthly / Yearly plans (prices set by admin), Join (recurring payment), referral card (give Rs 200 / get Rs 200, copy/share code).
23. **Account** — profile, stats (orders, wallet, saved), Wallet, Care profile, Saved addresses, Payment methods, Order updates toggle, **Appearance (Light / Dark / System)**, Language (EN / اردو), Help, Privacy & terms, Delete account, Log out (confirm sheet).
24. **Wallet** — balance card, top-up amounts, auto top-up rule, activity ledger, cashback.
25. **Care profile** — detergent (Regular / Sensitive / Eco), folded vs on hangers, starch level, fragrance-free, notes; applied to every order, overridable per order.
26. **Help & FAQ** — search, topics, accordion, chat with support, call support.
27. **Promo sheet** and **Log out sheet** (as in the prototype).

### 5.2 Partner app (`apps/partner`) — role-based (Rider, Laundry partner)
**Auth & onboarding**
- **Partner sign in** — choose role (Rider / Laundry partner), email or mobile number + password, forgot-password link (+ optional PIN and biometric unlock). Role comes from the server (custom claims); a user only sees the app for roles they hold.
- **Rider registration** (4 steps): details & zone → live selfie (front camera, face oval, liveness hint) → CNIC number (validate format `#####-#######-#`) + front and back photos (document frame, glare check) → motorbike registration, driving licence (optional photo), payout account (JazzCash / Easypaisa / bank IBAN) + terms consent → Submit.
- **Approval status** — Pending / Approved / Declined (with reason + "Update documents") / Banned (appeal via support); updates live via push + Firestore listener.
- Laundry partners are created/invited by the admin (shop details, staff logins); staff accept an invite by setting a password from the emailed link (A5).

**Rider**
- **Shift home** — online/offline switch (glowing), today's stats (tasks, earnings, cash held), next task card, queue including "Collect from laundry · ready" and "Drop at laundry" tasks.
- **Navigation** — map, turn card, route, open in Google Maps, customer card (masked call, chat), Slide to confirm arrival.
- **Pickup check-in** — count each item vs expected, photo of the bag, scan bag tag (QR/barcode), stains/damage notes; mismatch flow (customer confirms changes in their app; price recalculated server-side).
- **Drop at laundry / Collect from laundry** — scan bag tag, confirm counts with the laundry.
- **Delivery & proof** — keypad for the customer's 4-digit code (wrong code shakes), photo at door (optional), COD collection with "Cash received" + amount, "Customer not available" flow.
- **Earnings** — Today / Week, bars, breakdown (task pay, peak bonus, tips), cash to deposit at hub, payout history.
- **Profile** — documents status, vehicle, payout account, **Appearance (Light / Dark)**, support, sign out.
- Background location while online (foreground service on Android with a persistent notification; iOS background location permission with clear copy); battery-aware update rate.

**Laundry partner (vendor)**
- **Orders** — New / In process / Ready segments, cards with customer first name, pieces, items, due time, care notes.
- **Process order** — stage timeline Received → Washing → Pressing → Ready, move to next stage, **Mark done · notify rider**, photo of finished bag, report issue (damage found etc.).
- **Payouts** — weekly earnings, per-service breakdown, platform fee, statements.
- **Profile** — shop details, staff logins (owner can add/remove staff), payout account, appearance, sign out.

### 5.3 Admin app (`apps/admin`) and Admin web (`apps/web` → `/admin`) — same capabilities on both
- **Today / Overview** — revenue today (count-up), orders, on-time %, riders live, 30-day revenue chart, rider applications waiting, cash with riders, needs-attention list (unassigned, late, failed payments, damage claims, custom quotes).
- **Insights** — 7 / 30 / custom days: revenue line, orders by hour, service mix donut, top areas, conversion funnel (app opens → basket → checkout → paid), repeat rate, AOV, turnaround, customer rating, new vs returning customers, rider leaderboard, partner performance; CSV export.
- **Orders** — filters (status, zone, date, payment), search, detail drawer, assign/reassign rider, change slot, cancel/refund, add note, view timeline + proof photos.
- **Live dispatch** — map of riders (busy/free) and waiting orders, suggested rider (distance, load, rating), auto-assign all.
- **Riders & approvals** — Applications / Active / Banned & declined; review panel with selfie, CNIC front/back, face-match score, CNIC check, background check, vehicle, payout; **Approve / Decline (reason) / Ban / Restore**; every decision audited and pushed to the rider.
- **Laundry partners** — create/invite, shops, staff, capacity, rates, performance, payouts.
- **Catalog & quotes** — items table (name, category, icon or photo, price per service, turnaround, visible toggle), **Add / edit item** (live in customer app immediately), custom quote requests with photos → send quote.
- **Finance & cash** — collected today by method (card and other Safepay methods, wallet, COD), net revenue, cash with each rider + **Mark deposited**, money in vs out chart, partner payouts due, rider earnings due, customer wallet liability, refunds, gateway fees, full ledger with filters + CSV/PDF export, daily close report.
- **Customers** — list, segments (new, loyal, high value, at risk), profile drawer (orders, wallet, addresses, notes), send promo, block.
- **Promotions** — codes (percent / flat / free delivery), max discount, validity, usage limits, eligible services, first-order-only, preview; referral rules.
- **Settings** — zones & areas (map polygons), slots & capacity per zone, fees (free-pickup threshold, delivery fee, express surcharge), Club plans, partner commission, cancellation & damage policy, app versions (force update), content (FAQ, privacy, terms), admin users and roles.
- **Audit log** — who did what and when.
- Admin roles: Super admin, Operations, Finance, Support (permissions matrix).
- **Appearance toggle** in the top bar on both admin app and admin web.

### 5.4 Website (`apps/web`)
- **Marketing site** — hero (Dhulai, ab asaan.), instant price calculator, three services, how it works, live-tracking feature, Dhulai Club, app download badges, FAQ, areas served (Lahore zones), footer; SEO (metadata, sitemap, robots, Open Graph, JSON-LD LocalBusiness), Light / Dark.
- **Customer web app** — sign in (email or mobile + password) and sign up (email code), catalogue + basket, custom piece, checkout (address, slot, payment), order tracking with live map, account (orders, addresses, payment methods, wallet).
- **Become a partner** pages (rider sign-up info → download Partner app; laundry partner enquiry form).
- **Legal** — privacy policy, terms, refund policy (content editable by admin).

### 5.5 Business rules (defaults; all editable in Admin → Settings)
- Pricing per piece per service; prices come only from the server.
- Free pickup & delivery at subtotal ≥ Rs 1,000, otherwise Rs 150.
- Express 24 h: + Rs 150. Turnaround defaults: Ironing 24 h, Laundry 48 h, Dry Cleaning 72 h; the order's delivery date uses the longest service in it.
- Slots: 2-hour windows 9 am – 10 pm, 7 days, capacity per zone per slot.
- Promo: one code per order; types percent (with cap), flat, free delivery; first-order-only option.
- Referral: friend gets Rs 200 off first order; referrer gets Rs 200 credit after that order is delivered.
- Wallet: top-up by card/JazzCash/Easypaisa, 2% cashback, optional auto top-up.
- Club: monthly / yearly plans; benefits applied server-side.
- Cancellation: free until rider is en route; after that a fee (setting).
- Damage claims within 48 h of delivery; partner liability rules.
- Partner commission: platform fee % (default 12%).
- Delivery code: 4 digits, single use, generated per order.
- Sample figures shown in the prototype (Club prices, dashboard numbers) are placeholders.

### 5.6 Order state machine (put in `packages/contracts`, enforce on the server)
`DRAFT → PLACED → RIDER_ASSIGNED → PICKUP_EN_ROUTE → PICKED_UP → AT_LAUNDRY → WASHING → PRESSING → READY → COLLECT_EN_ROUTE → OUT_FOR_DELIVERY → DELIVERED`
Side states: `CANCELLED`, `PICKUP_FAILED`, `DELIVERY_FAILED`, `ON_HOLD (issue)`, `REFUNDED`. Custom item: `QUOTE_PENDING → QUOTED → ACCEPTED | DECLINED`. Rider application: `PENDING → APPROVED | DECLINED`, account `ACTIVE ↔ BANNED`. Every transition records actor, time, location (if rider) and reason.

---

## 6. The 10 phases

Each phase lists **Goal**, **Tasks**, **Definition of done**. Do them in order.

### PHASE 1 — Clean slate, monorepo and foundations
**Goal:** the old app is gone, a modern monorepo builds, CI is green, brand and tokens exist.
**Tasks**
1. Confirm the legacy tag exists (`legacy-skoon-v1` on commit `e3e79f3`); if not, create it. Remove every legacy file from `main` (old `App.js`, `index.js`, `android/`, `ios/`, bundle, Flow/Buck configs, lockfile v1).
2. Write a security note in `docs/SECURITY_NOTES.md`: the old Google Maps key and Android signing passwords were public in git history → owner must revoke/rotate (do not print the values).
3. Initialise pnpm workspaces + Turborepo + TypeScript project references; shared `packages/config` (tsconfig, ESLint flat config, Prettier, Tailwind preset).
4. Create empty-but-running apps: `apps/customer`, `apps/partner`, `apps/admin` (Expo Router, New Architecture, dev client), `apps/web` (Next.js App Router), `apps/api` (NestJS placeholder health endpoint; replaced by `apps/functions` in Phase 6 under the Firebase architecture).
5. `packages/tokens` from section 4 (light + dark), exported to NativeWind and Tailwind; fonts (Outfit, Inter, Noto Nastaliq Urdu) loaded in all apps.
6. Brand assets: SVG logo, app icons (iOS/Android adaptive, light/dark/tinted), splash screens, favicons, OG image — generated from the hanger mark.
7. `packages/contracts` skeleton with the enums and the state machine from 5.6; `packages/utils` (money in paisa, PKR formatting, phone +92, CNIC validation, Asia/Karachi dates) with unit tests.
8. Environment handling: `.env.example` per app, typed env validation (Zod), separate dev / staging / production; EAS profiles; no secrets committed.
9. Husky + lint-staged + commitlint; GitHub Actions: install, lint, typecheck, test, build web, `expo-doctor`.
10. `README.md` (setup, scripts), `CLAUDE.md` (copy section 0 rules + repo map), `docs/ARCHITECTURE.md`.
**Definition of done:** `pnpm i && pnpm dev` starts all apps; CI green; no "Skoon"/"Rith" left (`git grep -i -E "skoon|rith"` returns only the legacy note); tokens visible in a test screen in light and dark.

### PHASE 2 — Design system and UI kit
**Goal:** every component from section 4 exists for mobile and web, in light and dark, with motion.
**Tasks**
1. Build `packages/ui` (React Native) and `packages/ui-web` (shadcn-based) components listed in section 4, same names and props where possible.
2. Glass system: BlurView wrapper with Android performance fallback; ambient background; theme provider (Light / Dark / System) with persisted choice and animated switch.
3. Motion primitives: press scale + haptic, spring presets, shared-element/glass transitions, fly-to-basket helper, count-up, Skia charts (line, bars, donut, funnel), path-trim route drawing, confetti, check-draw.
4. Illustrations as SVG components (shirt with orbit, towels) and the full icon set.
5. Storybook for React Native (on-device) and Storybook for web, with every component in both themes and EN/UR.
6. `packages/i18n` with EN and UR, RTL mirroring tested on components.
7. Visual regression snapshots for web components (Playwright) and unit tests for logic components (stepper, OTP input, segmented control).
**Definition of done:** a "Kit" screen in each mobile app and `/kit` on web shows every component like the prototype's "UI kit" tab; both themes; RTL works; 60 fps on Android emulator profiling.

### PHASE 3 — Customer app UI (complete, mock data)
**Goal:** all 27 customer screens and sheets from 5.1, pixel-matched to the prototype, fully navigable with realistic mock data.
**Tasks**
1. `packages/mocks`: MSW (React Native + web) handlers for every endpoint the customer app needs, with Lahore seed data (zones, items with real-looking prices, promos, slots, addresses, orders in every state, rider, chat, wallet ledger). Mock latency and error toggles.
2. Data layer: `packages/api-client` interfaces + TanStack Query hooks that hit MSW now and the real API later.
3. Build every screen with Expo Router (tabs: Home, Orders, Club, Account; stacks for flows; sheets as modals), deep links (`dhulai://order/SK1004`), guest mode, empty/loading/error states, offline banner.
4. Live tracking simulated (rider moving along a route, ETA countdown, arrival push banner); chat simulated with typing and replies; snap-to-quote simulated.
5. Appearance and language switching from Account; all strings in i18n.
6. Component and screen tests (RNTL) for basket maths display, slot picker, OTP, stepper; one Maestro flow: onboarding → order placed.
**Definition of done:** every screen in `design/screens/*customer*` exists and matches in both themes; the full flow works on iOS simulator and Android emulator with mocks; no hardcoded strings.

### PHASE 4 — Partner app UI and Admin app UI (complete, mock data)
**Goal:** all partner screens (rider + laundry partner + registration + approval) and all admin mobile screens from 5.2 and 5.3.
**Tasks**
1. Partner: role picker sign in, 4-step rider registration with real camera capture (selfie oval, CNIC frame) and image picker fallback, approval status (all four states), rider tabs (Tasks, Route, Earnings, Profile), navigation with slide-to-arrive, pickup check-in, drop/collect at laundry, delivery code keypad, earnings, profile; laundry partner tabs (Orders, Payouts, Profile), process order stages, mark done.
2. Admin app: tabs (Today, Orders, Riders, Finance, Catalog) + Insights, Assign rider, Review application, Add item, Settings, theme toggle in header; charts with Skia.
3. Mock cross-app loop (shared mock store in `packages/mocks`): register rider → appears in admin applications → approve/decline/ban → rider status updates; add catalog item in admin → visible in customer mock; vendor marks done → rider queue shows "Collect"; custom quote sent → customer basket updates.
4. Permissions UX copy for camera, location (foreground + background for riders), notifications.
5. Tests: registration validation (CNIC format, required photos), stage transitions UI, admin approve/decline flows.
**Definition of done:** all screens in `design/screens/*partner*` and `*admin*` exist and match in both themes; the mock loops above work across apps.

### PHASE 5 — Web UI: marketing site, customer web app, admin web (complete, mock data)
**Goal:** every web page from 5.3 and 5.4, responsive (360 px → 1440 px+), light/dark, with motion.
**Tasks**
1. Marketing site with Lenis + GSAP reveal/parallax, instant price calculator, SEO, Open Graph images, sitemap.
2. Customer web app: sign-in (since changed to email or mobile + password, A1–A5), catalogue, custom piece, basket, checkout, tracking map, account.
3. Admin web: layout with sidebar + top bar (search, theme toggle, profile), pages — Overview & insights, Orders, Live dispatch, Riders & approvals (review panel), Laundry partners, Catalog & quotes, Finance & cash (ledger), Customers, Promotions, Settings, Audit log; tables with sorting, filters, pagination, CSV export; charts.
4. Route protection scaffolding (middleware) with mocked roles.
5. Playwright E2E for: price calculator, checkout with mocks, admin approve rider, admin add item.
6. Lighthouse ≥ 95 (performance, accessibility, SEO) on the marketing home page.
**Definition of done:** all web pages in `design/screens/*web*` exist and match; responsive; both themes; Playwright green. **UI is now complete across all apps.** Produce a UI completion report with screenshots of every screen in both themes.

### PHASE 6 — Firebase foundation: projects, auth, roles, rules and seed

**Goal:** staging runs on Firebase with real accounts, roles and Security Rules. Development runs fully on the Emulator Suite. The catalogue is seeded from the existing mock data. Customer and partner sign-up, sign-in and reset, and admin sign-in, work end to end against Firebase.

**Tasks**

1. **Projects and regions.**
   - Create `dhulai-staging` (Blaze) and use `demo-dhulai` for the emulators. Create `dhulai-prod` only when the owner approves (it can wait until Phase 10).
   - Measure latency from Lahore and record decision F5 (Firestore + Functions region, Realtime Database region, bucket region).
   - Set budgets and alerts (`docs/COSTS_AND_QUOTAS.md` §5).
   - Register the apps (bundle IDs per environment). Turn on App Check providers and email enumeration protection, and upgrade to Identity Platform for blocking functions.
   - Set up GitHub Actions deploys with Workload Identity Federation, so no service-account JSON exists.
2. **Repository** (owner approval for each package, rule 0.1.4).
   - Add `apps/functions` (TypeScript, Node LTS, Cloud Functions 2nd gen), `firebase.json`, `.firebaserc`, and `firebase/` (rules, indexes, Remote Config template).
   - Add `scripts/seed/`. Add the root scripts `pnpm emulators` and `pnpm seed`.
   - **Remove the Phase 1 NestJS placeholder `apps/api`**, its CI build step and the `nestjs` tsconfig preset, after showing the owner the exact diff.
3. **Secrets:** create the Secret Manager entries (code pepper, field-encryption key, email API key). Read them through `defineSecret`. Write a boot check that refuses to start with a missing secret.
4. **Auth functions** (`docs/AUTH_SPEC.md`):
   - Customer and rider sign-up with an emailed code (A2); sign-in by email or mobile number + password with lockout (A1, A4); single-use 30-minute reset links (A3).
   - Admin invite and email-code sign-in, re-authentication, at most 2 / at least 1 main admin, permissions one by one (O3–O6).
   - Custom claims, `sessionEpoch` revocation, `beforeUserSignedIn`, sign out everywhere, device list, account deletion.
   - Email through Brevo or Resend (decision F4), with a verified sender domain on staging.
5. **Security Rules** for Firestore, Realtime Database and Storage, default deny, covering every Phase 6 collection.
   - **IDOR rules test suite** with `@firebase/rules-unit-testing`.
   - App Check enforced in staging.
6. **Data:**
   - `users`, `phoneIndex`, admin roster, `settings`, `services`, `catalogItems`, `catalog/published` (`docs/DATA_MODEL.md`).
   - Firestore TTL policies; indexes file.
7. **Catalogue seed** (`docs/DATA_MODEL.md` §4):
   - `scripts/seed` imports the existing `@dhulai/mocks` exports without changing them: the three service options **Laundry (Wash & Fold), Dry Cleaning and Ironing (Steam Ironing)** with their icons and turnaround times, the Men / Women / Household items, every price per service, fees (including Express 24 h), and price ranges.
   - It writes Firestore with each item's icon kept and `imagePath` empty.
   - It also seeds Lahore zones, the first main admin from env, and test accounts on staging.
   - **A verification test proves the published catalogue equals the mock catalogue**: the same three services (Laundry, Dry Cleaning, Ironing) in the same order, item by item and price by price, and that every icon and image reference resolves.
8. **Firebase transport in `@dhulai/api-client`:**
   - Callable wrapper, error mapping to `ApiError`, Firestore read helpers, App Check and emulator wiring.
   - React Native Firebase in the three Expo apps (dev clients rebuilt); Firebase JS SDK + session-cookie route handlers in `apps/web`.
   - **Switch only auth, profile and catalogue read to Firebase.** Every other area stays on `@dhulai/mocks` behind the existing `*_API_MOCKS` switch. **No screen code changes.**
9. **Observability baseline:** structured logger, request IDs, Error Reporting, Crashlytics in the three apps, the `ops-health` function.
10. **Tests:**
    - Unit tests for auth helpers, guards, rate limits, code hashing and claims.
    - Emulator tests for every auth function: happy path, validation, unauthenticated, wrong role, another user's IDs, lockout, resend cooldown, duplicate email or number.
    - Rules tests.
    - Seed verification.
    - The existing app and web test suites still pass against mocks.

**Definition of done:**
- `pnpm emulators` + `pnpm seed` start a complete local backend at no cost.
- Staging is deployed, and a customer, a rider and an admin can sign up or sign in from the iOS app, the Android app and the web against staging.
- The catalogue shown by the apps comes from Firestore and matches the mock data exactly.
- Rules and function security tests are green, and `apps/api` is gone.
- The phase report has the endpoint table and the actual staging costs so far.

### PHASE 7 — Core business backend: catalogue admin, pricing, zones, addresses, slots, baskets, quotes and orders

**Goal:** a customer can build a basket, pick a slot and address in a served zone, and place an order (cash on delivery for now). All prices and totals come from the server, and admins manage the catalogue and quotes.

**Tasks**

1. **Catalogue admin:** create, edit and hide items, per-service prices, sort order. The service options **Laundry, Dry Cleaning and Ironing** (plus the Express 24 h option) stay exactly as they are; admins edit their prices and turnaround times, but cannot delete or rename the three services.
   - **Image upload** to Storage with server-side processing (WebP sizes, EXIF strip) and `imagePath` on the item; the icon stays as the fallback.
   - The published catalogue rebuilds and is live in the apps right away (§5.3).
2. **Zones and areas:** GeoJSON polygons, point-in-zone check in functions, waitlist.
   - Optional Places / Geocoding behind a flag, within free allowances (decision F2). The default is pin + area picker, with no paid Maps calls.
3. **Addresses:** CRUD with a server zone check (trigger). Saved place labels.
4. **Slots:** templates per zone (2-hour windows 9 am–10 pm), capacity per slot, holds with expiry (Cloud Task + TTL), Express 24 h, delivery date from the longest service turnaround.
5. **Basket and pricing service:**
   - Items, express, delivery fee and free threshold, promo, referral credit, Club benefits.
   - Integer paisa, one pure pricing module with a full test matrix, used by `basket-quote` and `orders-checkout`.
6. **Custom pieces and quotes:**
   - Photos uploaded to Storage (this also closes W7 on web).
   - Admin quote, customer accept or decline, in-app notification document (push arrives in Phase 9).
7. **Orders:**
   - Idempotent `orders-checkout` (cash on delivery and wallet-ready).
   - DH number counter; the state machine service (§5.6) with transactional transitions and `orders/{id}/events`.
   - Cancellation rules and fee, reschedule, delivery code (hashed, single use).
8. **Promotions and referrals:** percent with cap, flat, free delivery, first-order-only, usage limits, eligible services, abuse checks (install ID, phone, address).
9. **Wire to Firebase:** the customer app and customer web for catalogue, addresses, slots, basket, custom pieces, promos, checkout (cash on delivery) and the orders list and detail; the admin app and admin web for catalogue and quotes. Mocks stay for tests.
10. **Tests:**
    - Pricing matrix (every fee, promo, credit and Club combination).
    - State machine transitions (allowed and refused, by role).
    - Slot capacity under concurrent checkouts.
    - Idempotent checkout.
    - Rules and IDOR tests for every new path.
    - Catalogue image upload rejects bad files.

**Definition of done:**
- On staging, a cash-on-delivery order is placed from iOS, Android and web. Totals always come from the server.
- An admin adds an item with a photo and it appears in the customer app.
- All tests are green, and the endpoint table is in the report.

### PHASE 8 — Payments and finance: Safepay, refunds, wallet, ledger, payouts and reconciliation

**Goal:** real online payments through Safepay (sandbox on staging), a balanced double-entry ledger, and every money flow (wallet, refunds, rider earnings, partner payouts, cash on delivery) correct on the server.

**Tasks**

1. **Before coding**, re-read Safepay's official docs and SDK. Get written answers to the open questions in `docs/PAYMENTS_SAFEPAY.md` §9, at least Q1, Q3 and Q4. Store the sandbox credentials in Secret Manager.
2. **Checkout with Safepay:**
   - Tracker + TBT + checkout URL on the server.
   - Mobile WebView (`react-native-webview`, owner approval) and web redirect.
   - A "confirming payment" state that waits for the server.
   - Abandoned-payment expiry.
3. **Webhook function:** raw-body HMAC verification, `evt_` dedupe, age check, status-API verification, a transactional state change, a 2xx reply within 10 s.
4. **Status-check fallback** (Cloud Task) and the Finance "check with Safepay" action.
5. **Refunds and reversals** through the official SDK, with the documented limits (partial total ≤ paid, Raast full only, cards ≤ 90 days, reversal before settlement). Timeout handling with no blind retry; re-authentication and audit.
6. **Wallet and ledger:**
   - Double-entry ledger and account balances.
   - Wallet top-up through Safepay, pay by wallet, 2% cashback on delivery, refund to wallet.
   - Auto top-up only if Safepay confirms merchant-initiated charges (Q6).
7. **Payment methods list** driven by the server and Remote Config. JazzCash, Easypaisa, Apple Pay and Google Pay stay hidden until Safepay confirms them (Q1, Q2). Saved cards only through Safepay tokenisation.
8. **Club memberships:** Safepay subscriptions if confirmed (Q7), otherwise manual renewal with reminders. Benefits applied on the server.
9. **Finance backend:**
   - Rider earnings (task pay, tips at 100%), partner payouts (platform fee 12% default), weekly statements (scheduled).
   - Mark paid with a reference (re-authentication, idempotent per period).
   - Cash-on-delivery cash with riders and Mark deposited.
   - Gateway fee records.
   - **Daily reconciliation** with alerts.
10. **Receipts:** invoice numbers, receipt email (through the email provider) and the receipt PDF.
11. **Wire to Firebase:** payments, wallet, Club and receipts in the customer app and web; Finance & cash in the admin app and admin web.
12. **Tests:**
    - Webhooks: valid, invalid, missing or tampered signature; duplicates; out of order; amount, currency or order mismatch.
    - Redirect alone never marks paid.
    - Idempotent checkout and refunds.
    - Refund limits.
    - Ledger balancing in every scenario.
    - Reconciliation detects a seeded mismatch.
    - A real sandbox card payment, a failed payment and a refund on staging.

**Definition of done:**
- On staging, an order is paid by card through the Safepay sandbox from iOS, Android and web, and is marked paid only by the verified webhook or status check.
- A refund completes, the ledger balances, and the daily reconciliation report is clean.
- All tests are green, and the endpoint table is in the report.

### PHASE 9 — Notifications and real-time operations: push, inbox, email, riders, laundries, dispatch, tracking, chat, claims and ratings

**Goal:** the full physical workflow works end to end on real devices with live updates.

**Tasks**

1. **Push and inbox:**
   - FCM for the three apps (APNs key for iOS; `expo-notifications` or React Native Firebase Messaging, owner approval).
   - Templates and deep links, preference settings, the in-app notification centre.
   - Email workflows: order confirmation, delivered, claim updates, partner invite, rider decisions.
   - iOS Live Activity and Android ongoing notification for active orders, if the owner approves the native work.
2. **Rider registration and KYC:**
   - Uploads to the private KYC path.
   - CNIC format check, encrypted CNIC + HMAC uniqueness.
   - Manual review in admin (an identity-verification provider only if the owner picks one later).
   - Approve, decline (reason), ban, restore, each with audit, push and claims update.
   - Approval status updates live (Firestore listener + push).
3. **Laundry partners:** invites (A5: set a password from the emailed link), shops, staff, capacity, order intake, stage updates (Received → Washing → Pressing → Ready), Mark done that notifies the rider.
4. **Dispatch:**
   - Manual assignment, suggested rider (distance by haversine from the latest location, load, rating, zone), auto-assign all, reassignment.
   - The rider task queue: pickup, drop at laundry, collect from laundry, deliver.
5. **Live tracking:**
   - Rider location to Realtime Database with the GPS budget (`docs/BACKEND_ARCHITECTURE.md` §8).
   - Tracking access granted on assignment and revoked on delivery.
   - Customer map and ETA.
   - Admin live dispatch map.
   - Background location for riders (foreground service on Android, iOS permission copy).
   - **Maps:** stylised maps stay until the owner approves Google Maps (P1 / F2). Maps SDK display on mobile is free; Routes and ETA calls only within free allowances.
6. **Proofs:** bag tag scan (scanner library needs owner approval), item counts with customer confirmation on a mismatch (server reprices), photos, delivery code check, cash collection.
7. **Chat:** Firestore messages under rules, a push trigger, typing and presence in Realtime Database, image messages through Storage, masked contact (calls go through support; no masked-calling provider).
8. **Support:** tickets and damage claims within 48 h, ratings and tips (tips credited to rider earnings through the ledger).
9. **Wire to Firebase:** the partner app (every rider and laundry screen); the realtime parts of the customer app and web (tracking, chat, push, notifications); admin dispatch, riders, partners and support.
10. **Tests:**
    - Dispatch suggestion.
    - KYC state transitions.
    - Rules for tracking and chat (non-participants refused).
    - Delivery code check.
    - GPS throttle rule.
    - Background location on a real Android phone and iPhone.
    - Push delivery on both platforms.

**Definition of done:** on staging, a full loop works on real devices with every live update arriving:
1. The customer orders and pays.
2. An admin or auto-assign gives the job to a rider.
3. The rider picks up with counts.
4. The laundry processes the order and marks it done.
5. The rider collects and delivers with the code.
6. The customer rates and tips.

All tests are green.

### PHASE 10 — Admin integration, analytics, monitoring, security testing and production launch

**Goal:** every admin screen shows live data. The system is hardened, observable, backed up and published.

**Tasks**

1. **Admin integration:**
   - Orders management, customers (segments, block), promotions, settings (zones with polygon editor, slots, fees, Club plans, commission, policies, content, app versions / force update), admin users, audit log viewer.
   - **Remove all mock code from production builds** (`@dhulai/mocks` stays for tests and the offline demo only).
2. **Analytics and reporting:**
   - `stats/*` aggregates maintained by triggers and a daily roll-up; Firestore `count()`/`sum()` for ad-hoc totals.
   - Insights (revenue, orders by hour, service mix, areas, funnel via Google Analytics, repeat rate, AOV, turnaround, ratings, leaderboards), date ranges, CSV/PDF export.
   - BigQuery export only if needed and approved.
3. **Monitoring and alerts:** Cloud Monitoring alerts (function error rate, payment and webhook failures, reconciliation differences, Firestore reads and Realtime Database download spikes), Crashlytics velocity alerts, uptime check on the website and `ops-health`, log retention.
4. **Backups:** Firestore PITR + scheduled backups in production, Storage retention rules, **a restore drill into staging**, KYC and GPS retention jobs.
5. **Performance and cost pass:** listener audit, query and index review, function cold starts (`minInstances` only with a reason and approval), image sizes, a 60 fps check on a mid-range Android, a load test against staging (k6 or the Firebase emulator load scripts) on checkout, auth and tracking writes.
6. **Security testing:**
   - OWASP ASVS (backend) and MASVS (mobile) review.
   - Full IDOR / rules suite, App Check enforcement verified, rate limits.
   - File upload safety, secrets audit (no secret outside Secret Manager), dependency audit clean of high/critical.
   - Certificate pinning and jailbreak/root detection decisions; data retention and deletion.
   - Privacy and compliance for Pakistan (owner and legal approve the policy texts); account deletion in the apps.
7. **CI/CD:** preview channels (App Hosting / Hosting preview, EAS Update channels), staging → production promotion, rules and index deploy checks, a functions smoke test after deploy.
8. **Production launch:**
   - Create `dhulai-prod` (Blaze, budget alerts) and deploy functions, rules, indexes and Remote Config.
   - Domains (`dhulai.pk`, App Links / Universal Links for reset links), DNS, SSL, email sender domain (SPF/DKIM/DMARC).
   - Safepay **live** credentials in Secret Manager and the live webhook endpoint.
   - Restricted Google API keys, APNs key, seeded production settings, zones and catalogue (with the seed verification).
9. **App stores:** EAS Build/Submit for the 3 apps, store listings, privacy labels / data safety, review notes and demo accounts.
10. **Documentation and handover:** runbooks (incident, payment failure, webhook outage, rider ban appeal, refund, restore from backup, rotate a secret), admin user guide, release guide, environment variable and secret list (names only).

**Definition of done:**
- Production is live on Firebase with Safepay live, and all three apps are submitted or approved.
- Budgets, monitoring and alerts are active, and a backup restore has been tested.
- Documentation is complete, with a final report listing everything delivered.

---

## 7. Things to ask the owner (collect answers in Phase 1, keep in `docs/DECISIONS.md`)
- Bundle IDs / package names and whether to reuse the old Android listing.
- Domain names.
- Budget limits for the Firebase billing account (staging, production) and who receives alerts.
- Firebase / Google Cloud regions (decision F5) and website hosting (F7).
- Safepay merchant account (sandbox now, live before launch) and the answers to `docs/PAYMENTS_SAFEPAY.md` §9.
- Email provider (Brevo or Resend) and the sender domain.
- Identity-verification provider for CNIC + face match (or manual review only at launch).
- Club plan prices, delivery fees, commission %, cancellation and damage policies.
- Urdu translation reviewer.
- Apple Developer and Google Play accounts (owner's organisation).

Until an answer arrives, use the defaults in this file, the Emulator Suite and provider interfaces with dev implementations, and list the open item in the phase report.

---

## 8. Phase report template (end of every phase)
```
## Phase N report
Built: …
Not built / deferred (why): …
How to run: …
Tests: … (counts, coverage where relevant)
Screens / pages finished: … (with screenshot paths)
Decisions made: …
Open questions for the owner: …
Known issues: …
Next step: Phase N+1 — first task …

Phase N is complete. Do I have your permission to start Phase N+1?
```
