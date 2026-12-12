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
2. **Everything up to date.** Before installing anything, check the latest stable version (`npm view <pkg> version`, official docs). Use current majors only. At the time of writing: Expo SDK 58 (React Native 0.88, React 19.x), Next.js 16.x, NestJS 12, TypeScript 6. If newer stable versions exist when you run, use them. Never use deprecated packages. For Expo apps always install native packages with `npx expo install`.
3. **TypeScript strict everywhere.** No `any` without a comment explaining why. Shared types come from `packages/contracts`.
4. **UI first, backend later.** Phases 1–5 build all UI against a typed mock API. Phases 6–10 build the real backend and swap mocks for real calls **without changing screen code** (only the data layer changes).
5. **Security by default.** HTTPS only, no secrets in git, server-side pricing, server-side OTP, tokens in secure storage, role checks on every API route, audit logs for admin actions. The old app had all of these wrong; do not repeat any of them.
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
9. **Database changes only through migrations**, never edit an applied migration, always reversible, never drop or rename columns holding data without a written migration plan approved by the owner.
10. **Never run destructive commands** (`rm -rf`, `git push --force`, `prisma migrate reset`, dropping tables, deleting cloud resources) against anything except your local dev environment, and only when the task needs it.

---

## 0.2 Security and API standards (mandatory, production-grade)
Treat every endpoint as public and every client (app, web, rider phone) as untrusted. The server is the only source of truth.

**Authentication & sessions**
- OTP generated and checked **only on the server**; never returned in any response or log. Store a hash; 5-minute expiry; max 5 attempts per code; resend cooldown 60 s; per-phone, per-IP and per-device rate limits; lockout with backoff.
- Access tokens (JWT, 15 min, asymmetric signing e.g. EdDSA/RS256, `aud`/`iss`/`exp` checked) + rotating refresh tokens (opaque, hashed in DB, bound to device, single use; reuse detection revokes the whole family).
- Admins: email + Argon2id password + mandatory TOTP 2FA; sessions shorter; re-auth required for sensitive actions (refunds, bans, payouts, role changes, settings).
- Tokens on mobile in `expo-secure-store` only; on web in `HttpOnly; Secure; SameSite=Lax/Strict` cookies with CSRF protection — never in localStorage.
- Logout everywhere, session list per user, token revocation on ban, role change or password change.

**Authorisation (every route, no exceptions)**
- Default deny: a global guard requires auth unless a route is explicitly marked public.
- Role + permission check **and** ownership check on every resource (customer → own orders/addresses/wallet; rider → only assigned tasks; laundry partner → only own shop's orders; admin → per-permission). Write an automated test that tries every route with the wrong role and another user's IDs (IDOR test suite).
- Use non-guessable IDs (UUIDv7/ULID) in URLs; human order numbers (e.g. `DH-10482`) are display only.
- Banned/declined/pending riders cannot reach rider endpoints; checked on the server and on the socket.

**Input, output and data**
- Validate every body, query, param and socket message with Zod schemas from `packages/contracts`; reject unknown fields (strip/whitelist); limits on string lengths, array sizes, numbers and page sizes.
- Response DTOs: never return password hashes, OTP data, tokens, internal notes, other users' phone numbers, KYC URLs (except to authorised admins via short-lived signed URLs).
- Money: integer paisa, all totals, fees, discounts, wallet balances, commissions and payouts computed on the server inside DB transactions; client-sent prices are ignored.
- Idempotency keys required on checkout, payments, refunds, top-ups, payouts and webhook handling; unique constraints to prevent double charges and double payouts.
- Order/status changes only through the state machine service with row locking (no direct updates).
- Prisma parameterised queries only; no raw SQL with string building.
- Encrypt sensitive columns at rest (CNIC number, payout accounts) with app-level encryption (KMS-managed key); mask in UI (`35202-*****67-1`).
- Phone numbers masked between customer and rider; chat goes through the server.

**Payments & webhooks**
- Never handle raw card numbers (gateway-hosted fields/SDK, tokens only).
- Verify webhook signatures, timestamp tolerance, replay protection, IP allow-list where the provider documents one; payment marked paid **only** from a verified webhook or server-to-server status check — never from the app's redirect.
- Daily reconciliation job compares gateway records with the ledger and alerts on any difference.

**Files & KYC**
- Upload via signed URLs with content-type and size limits; server verifies magic bytes, re-encodes images, strips EXIF/GPS; malware scan hook.
- KYC bucket private, no listing, signed read URLs ≤ 5 minutes, access logged in the audit log; retention and deletion policy.

**Transport, headers and abuse**
- HTTPS everywhere (HSTS on web/API), TLS 1.2+; no HTTP fallback anywhere in apps (no cleartext traffic on Android, ATS on iOS).
- Helmet security headers, strict CORS allow-list, CSP on web, `X-Request-Id`.
- Rate limiting (Redis) per IP, user and route; stricter on auth, OTP, promo redemption, search and uploads. Bot protection on web forms (Turnstile/reCAPTCHA).
- Promo/referral abuse checks (device fingerprint, phone, address, payment method).
- Realtime: JWT auth on socket connect, re-check permission on every room join, server-side throttling of rider GPS, never trust client-sent order status.

**Secrets, logging and operations**
- Secrets only in env/secret managers (EAS secrets, Vercel env, host secrets); validated at boot; separate keys per environment; Google Maps keys restricted by bundle ID / SHA-1 / domain; secret scanning in CI (gitleaks) blocks commits.
- Structured logs without PII, OTPs, tokens or card data; audit log (append-only) for every admin and money action: who, what, before/after, IP, time.
- Dependency audit in CI (fail on high/critical), Renovate for updates, lockfile committed.
- Backups with point-in-time recovery; tested restore.

**API design standards**
- REST, versioned under `/v1`, consistent naming, cursor pagination, filtering and sorting whitelists.
- One error format: `{ error: { code, message, details?, requestId } }`; correct HTTP status codes; no stack traces in production.
- OpenAPI documents every endpoint, auth requirement and error; the typed client is generated from it, never hand-written.
- Every endpoint ships with: validation, auth guard, permission + ownership check, rate limit, unit + e2e tests (happy path, validation error, unauthenticated, wrong role, other user's resource).
- Timeouts and retries with backoff for all external providers; circuit breaker for payments, SMS and maps; graceful messages to users.

A phase that adds or changes endpoints is **not done** until the security tests for those endpoints pass and the phase report includes an endpoint table: method, path, roles allowed, rate limit, tests.

---

## 1. Product summary

**Dhulai** ("Dhulai, ab asaan.") is a laundry pickup and delivery service launching in **Lahore, Pakistan**.
Customers book Laundry (wash & fold), Dry Cleaning and Ironing, priced **per piece**. A rider picks the clothes up in a 2-hour slot, drops them at a partner laundry, the laundry processes them and marks them ready, a rider collects and delivers them back. Customers pay by card, wallet, JazzCash, Easypaisa, Apple Pay / Google Pay or cash on delivery, and follow everything live.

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
| Mobile data | TanStack Query + typed API client; Zustand for small local UI state; MMKV for non-sensitive cache; `expo-secure-store` for tokens |
| Mobile platform | `expo-notifications`, `expo-location` (+ background location for riders), `expo-camera`, `expo-image-picker`, `expo-local-authentication`, `expo-haptics`, `expo-localization`, `expo-updates` |
| Maps | Google Maps Platform: `react-native-maps` (Google provider) on mobile, `@vis.gl/react-google-maps` on web; Places Autocomplete restricted to Pakistan, Geocoding, Routes API for ETA |
| Web | Next.js (App Router, Server Components, latest), Tailwind CSS (latest), shadcn/ui + Radix primitives themed to Dhulai, Motion (framer-motion successor), Lenis + GSAP ScrollTrigger on the marketing pages only, Tremor (or Recharts) for admin charts, next-intl for EN/UR |
| Validation / contracts | Zod schemas in `packages/contracts`, shared by apps and API; OpenAPI generated from the API; typed client generated from OpenAPI |
| Backend | NestJS (latest) on Node LTS, Fastify adapter |
| Database | PostgreSQL 17+ with PostGIS (zones, distance), Prisma ORM (latest) with migrations |
| Cache / queues | Redis + BullMQ (notifications, auto-assign, payouts, reports) |
| Realtime | Socket.IO gateway on NestJS with Redis adapter (rider GPS, order status, chat) |
| Files | S3-compatible object storage (Cloudflare R2 or AWS S3), private bucket for KYC with short-lived signed URLs, public CDN bucket for catalog images |
| Auth | Phone OTP (customers, partners), email + password + TOTP 2FA (admins); short-lived JWT access tokens + rotating refresh tokens stored hashed; RBAC + permissions |
| SMS / OTP | Adapter interface; Pakistani SMS provider chosen by owner (`[SMS PROVIDER]`); dev adapter logs codes to console |
| Payments | Adapter interface with: card gateway `[PAYMENT GATEWAY]` (evaluate Pakistani gateways such as Safepay or PayFast — verify current docs), JazzCash Merchant API, Easypaisa Merchant API, Apple Pay / Google Pay via the card gateway if supported, Cash on delivery; webhooks verified with signatures |
| Identity check | Adapter for CNIC verification and selfie face-match `[VERIFICATION PROVIDER]`; dev adapter returns a fake score |
| Push | Expo Push Service (FCM / APNs underneath) |
| Email | Resend or SES (receipts, admin alerts) |
| Analytics | PostHog (product analytics, feature flags) |
| Errors / monitoring | Sentry (all apps + API), OpenTelemetry traces on the API, uptime checks |
| Testing | Vitest (packages, web, API unit), Jest + React Native Testing Library (mobile), Playwright (web E2E), Maestro (mobile E2E), Supertest (API e2e), MSW (mock API in Phases 1–5) |
| Tooling | ESLint (flat config) + Prettier, Husky + lint-staged, commitlint, Changesets, Renovate |
| CI/CD | GitHub Actions; EAS Build / Submit / Update for mobile; Vercel for web; API + DB on a managed host (choose in Phase 6: Railway, Render, Fly.io or AWS; prefer a region close to Pakistan, e.g. Middle East or Mumbai) |
| Docs | `README.md`, `docs/` (architecture, runbooks), Storybook for the UI kit |

If you believe any choice is wrong or outdated when you run, stop and explain with evidence before changing it.

---

## 3. Repository structure (target)

```
laundry-live/                      (repo; product name Dhulai)
├─ apps/
│  ├─ customer/        Expo app  · bundle id pk.dhulai.app         · name "Dhulai"
│  ├─ partner/         Expo app  · bundle id pk.dhulai.partner     · name "Dhulai Partner"   (riders + laundry partners)
│  ├─ admin/           Expo app  · bundle id pk.dhulai.admin       · name "Dhulai Admin"
│  ├─ web/             Next.js   · dhulai.pk (marketing + customer web) and /admin (admin panel) — or admin.dhulai.pk via middleware
│  └─ api/             NestJS    · api.dhulai.pk
├─ packages/
│  ├─ tokens/          design tokens (colours, type, radius, spacing, shadows, motion, glass) → exported for NativeWind and Tailwind
│  ├─ ui/              React Native design system (glass components, light/dark)
│  ├─ ui-web/          Web design system (shadcn-based, same tokens)
│  ├─ contracts/       Zod schemas + TS types for every entity and endpoint, enums, order state machine
│  ├─ api-client/      typed client (generated from OpenAPI) + TanStack Query hooks
│  ├─ mocks/           MSW handlers + realistic Lahore seed data used in Phases 1–5 and in tests
│  ├─ i18n/            EN + UR strings, number/date/currency formatters (PKR, Asia/Karachi)
│  ├─ utils/           shared helpers (phone, CNIC, money in paisa, dates)
│  └─ config/          tsconfig, eslint, prettier, tailwind presets
├─ design/
│  ├─ prototype/index.html
│  └─ screens/*.jpg
├─ docs/
├─ .github/workflows/
├─ turbo.json · pnpm-workspace.yaml · package.json · README.md · CLAUDE.md
```

Bundle IDs above are proposals; confirm with the owner in Phase 1 (they may want to keep the old Android package for the Play listing — see Phase 10).

### 3.1 Professional code organisation (mandatory)
The code must be easy for a human to read, review and edit by hand, and easy for tools and AI to change safely. Follow this structure exactly; document it in `docs/CODE_STRUCTURE.md` and keep it up to date.

**General rules**
- **Feature-based structure:** code is grouped by feature (orders, basket, tracking, riders…), not by file type across the whole app. Everything for one feature lives together.
- **One responsibility per file.** Soft limit ~250 lines per file and ~50 lines per function; split when bigger.
- **Clear layers, one direction of imports:** `app (routes/screens) → features → shared (components, hooks, lib) → packages`. Features never import from other features' internals — only from their `index.ts` public API. Enforce with ESLint (`import/no-restricted-paths` or `eslint-plugin-boundaries`).
- **No business logic in screens/components.** Screens compose UI; logic lives in hooks/services; API calls only in `api/` files using `packages/api-client`.
- **Naming conventions:** folders and files `kebab-case` (`order-card.tsx`), React components `PascalCase`, hooks `useSomething` in `use-something.ts`, constants `UPPER_SNAKE_CASE`, types/interfaces `PascalCase`, NestJS files `orders.controller.ts`, `orders.service.ts`, `orders.module.ts`, DTOs `create-order.dto.ts`. Tests next to the file: `order-card.test.tsx`, API e2e in `test/`.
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
│  ├─ lib/                   api setup, query client, storage, analytics, sentry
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

**NestJS (`apps/api`)**
```
apps/api/
├─ src/
│  ├─ main.ts  app.module.ts
│  ├─ config/                typed env + config modules
│  ├─ common/                guards, decorators, interceptors, filters, pipes, utils
│  ├─ infrastructure/        prisma, redis, queues, storage, mail, sms, push, payments (adapters), maps
│  ├─ modules/
│  │  ├─ orders/
│  │  │  ├─ dto/             create-order.dto.ts, order-response.dto.ts
│  │  │  ├─ orders.controller.ts
│  │  │  ├─ orders.service.ts
│  │  │  ├─ orders.repository.ts
│  │  │  ├─ orders.state-machine.ts
│  │  │  ├─ orders.module.ts
│  │  │  └─ orders.service.spec.ts
│  │  ├─ auth/ users/ customers/ addresses/ catalog/ custom-items/ basket/ pricing/ promos/
│  │  ├─ slots/ zones/ payments/ wallet/ club/ riders/ kyc/ partners/ dispatch/ tracking/
│  │  ├─ chat/ notifications/ tickets/ ratings/ payouts/ finance/ analytics/ settings/ content/ audit/ admin-users/
│  └─ realtime/              socket gateways
├─ prisma/                   schema.prisma, migrations/, seed/
├─ test/                     e2e tests, security (IDOR/role) suites, factories
└─ README.md
```
Controller = HTTP only; service = business rules; repository = database access; adapters for every external provider behind an interface.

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
2. **Sign in** — phone (+92) → send code; Continue with Apple / Google.
3. **Verify code** — 4–6 digit OTP, auto-fill (iOS one-time-code, Android SMS Retriever), resend timer, verified state.
4. **Home** — pickup address selector, theme button, notifications bell (badge), greeting, hero card with shirt illustration (parallax) + Book a pickup, live order strip (opens tracking), services grid (Laundry, Dry Clean, Ironing, Express), Dhulai Club banner, "Our promise" horizontal cards, Repeat last order, in-app push banner when the rider is near.
5. **Notifications** — All / Orders / Offers filter, unread dots, mark all read, tap → deep link.
6. **Snap to quote** — camera viewfinder, scan line, detection boxes pop in, found items list with estimate, Add all to basket. (Phase 3: simulated. Phase 8: optional ML/vision provider adapter; until then the admin confirms.)
7. **Service & items** — service chips (Laundry / Dry Cleaning / Ironing), category segment (Men / Women / Household), item cards with icon/photo, price per piece, Add → stepper morph, fly-to-basket, basket dock with live count and total; bottom card "Can't find your item? Add a custom piece".
8. **Custom piece** — name, service, fabric chips, photos (multiple), quantity, details/care notes, typical price range; added to basket as "Quote pending"; admin sends a quote; customer gets a push and accepts in the basket before checkout.
9. **Basket** — grouped by service, inline steppers, custom items with quote status, promo row (opens Offers sheet), pickup & delivery slot row, address row, "Care for this order" chips, bill breakdown (subtotal, pickup & delivery fee, express, promo, credit), total, Continue to payment.
10. **Offers sheet** — enter code, available coupons with "Best value" tag, not-eligible state, one code per order.
11. **Pickup & delivery slots** — day chips (next 6 days), 2-hour slot grid with live capacity (Full / 2 left / Popular), Express 24 h toggle, computed delivery date.
12. **Address on map** — draggable map with fixed centre pin (lifts while dragging), search (Places, Pakistan only), use my location, saved place chips (Home / Office / custom), house/flat, landmark, rider note; zone check ("We don't serve this area yet" + waitlist).
13. **Payment** — referral credit toggle, saved cards, Dhulai Wallet, JazzCash, Easypaisa, Apple Pay (iOS) / Google Pay (Android), Cash on delivery, add card; Pay button with processing state.
14. **Add card** — live card preview, flips on CVV focus, brand detection, save card toggle, 3-D Secure handling (gateway web view / SDK).
15. **Order placed** — check draw, confetti, summary (pickup, delivery, paid, saved), Track my order.
16. **Live tracking** — full map, route, animated rider, home pin, ETA countdown, 5-step status bar, rider card (call masked number, chat), 4-digit delivery code, "arrived" push; iOS Live Activity + Android ongoing notification (Phase 8).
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
- **Partner sign in** — choose role (Rider / Laundry partner), phone + OTP (+ optional PIN and biometric unlock). Role comes from the server; a user only sees the app for roles they hold.
- **Rider registration** (4 steps): details & zone → live selfie (front camera, face oval, liveness hint) → CNIC number (validate format `#####-#######-#`) + front and back photos (document frame, glare check) → motorbike registration, driving licence (optional photo), payout account (JazzCash / Easypaisa / bank IBAN) + terms consent → Submit.
- **Approval status** — Pending / Approved / Declined (with reason + "Update documents") / Banned (appeal via support); updates live via push + socket.
- Laundry partners are created/invited by the admin (shop details, staff logins); staff accept an invite by OTP.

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
- **Finance & cash** — collected today by method (card, wallet, JazzCash/Easypaisa, COD), net revenue, cash with each rider + **Mark deposited**, money in vs out chart, partner payouts due, rider earnings due, customer wallet liability, refunds, gateway fees, full ledger with filters + CSV/PDF export, daily close report.
- **Customers** — list, segments (new, loyal, high value, at risk), profile drawer (orders, wallet, addresses, notes), send promo, block.
- **Promotions** — codes (percent / flat / free delivery), max discount, validity, usage limits, eligible services, first-order-only, preview; referral rules.
- **Settings** — zones & areas (map polygons), slots & capacity per zone, fees (free-pickup threshold, delivery fee, express surcharge), Club plans, partner commission, cancellation & damage policy, app versions (force update), content (FAQ, privacy, terms), admin users and roles.
- **Audit log** — who did what and when.
- Admin roles: Super admin, Operations, Finance, Support (permissions matrix).
- **Appearance toggle** in the top bar on both admin app and admin web.

### 5.4 Website (`apps/web`)
- **Marketing site** — hero (Dhulai, ab asaan.), instant price calculator, three services, how it works, live-tracking feature, Dhulai Club, app download badges, FAQ, areas served (Lahore zones), footer; SEO (metadata, sitemap, robots, Open Graph, JSON-LD LocalBusiness), Light / Dark.
- **Customer web app** — sign in (OTP), catalogue + basket, custom piece, checkout (address, slot, payment), order tracking with live map, account (orders, addresses, payment methods, wallet).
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
4. Create empty-but-running apps: `apps/customer`, `apps/partner`, `apps/admin` (Expo Router, New Architecture, dev client), `apps/web` (Next.js App Router), `apps/api` (NestJS placeholder health endpoint).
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
2. Customer web app: OTP sign-in, catalogue, custom piece, basket, checkout, tracking map, account.
3. Admin web: layout with sidebar + top bar (search, theme toggle, profile), pages — Overview & insights, Orders, Live dispatch, Riders & approvals (review panel), Laundry partners, Catalog & quotes, Finance & cash (ledger), Customers, Promotions, Settings, Audit log; tables with sorting, filters, pagination, CSV export; charts.
4. Route protection scaffolding (middleware) with mocked roles.
5. Playwright E2E for: price calculator, checkout with mocks, admin approve rider, admin add item.
6. Lighthouse ≥ 95 (performance, accessibility, SEO) on the marketing home page.
**Definition of done:** all web pages in `design/screens/*web*` exist and match; responsive; both themes; Playwright green. **UI is now complete across all apps.** Produce a UI completion report with screenshots of every screen in both themes.

### PHASE 6 — Backend foundation: API, database, auth and roles
**Goal:** production-grade NestJS API with PostgreSQL, authentication, RBAC, files and the core catalog.
**Tasks**
1. Choose and document hosting (API, Postgres + PostGIS, Redis, object storage) for staging and production; infrastructure as code where reasonable; Docker Compose for local dev.
2. Prisma schema for all entities: users, roles & permissions, customer profiles, partner profiles (rider, laundry partner, staff), KYC documents, devices & push tokens, cities/zones/areas (PostGIS polygons), addresses (geo point), services, categories, items (+ per-service prices, visibility, images), promos, referrals, club plans & memberships, wallets & ledger entries (double-entry), payment methods (tokenised references only), slots & capacity, baskets, orders, order items, custom items & quotes, order events, assignments, bag tags, proofs (photos, codes), chats & messages, notifications, tickets/claims, ratings & tips, payouts, cash deposits, settings, content pages, audit logs. Money as integer paisa.
3. Auth module: phone OTP (rate-limited, hashed codes, 5-minute expiry, attempt limits, verified only on server), admin email + password (Argon2id) + TOTP 2FA, JWT access (15 min) + rotating refresh tokens (hashed, device-bound, revocable), logout everywhere, account deletion.
4. RBAC guard + permission decorators; ownership checks (a customer can only read their own data — fixes old issue S-3).
5. Files module: signed upload URLs (size/type limits, image re-encoding, EXIF strip), private KYC bucket with short-lived signed read URLs, virus scan hook.
6. Catalog, zones, slots, content, settings endpoints (public read + admin write).
7. OpenAPI generation → `packages/api-client` regenerated; contracts aligned with `packages/contracts`.
8. Security baseline: Helmet, CORS allow-list, rate limiting (Redis), request validation, consistent error format, request IDs, structured logging (pino), Sentry, health/readiness endpoints.
9. Seed script for Lahore (zones, items, prices, admin user from env).
10. Tests: unit for auth, guards, money utils; e2e for OTP login, token refresh, role denial, ownership denial.
**Definition of done:** staging API deployed over HTTPS; auth works from a REST client; OpenAPI docs at `/docs` (protected in production); tests green.

### PHASE 7 — Orders engine, pricing, promos, wallet and payments
**Goal:** a customer can place and pay for a real order; all money logic lives on the server.
**Tasks**
1. Basket service: server-side pricing (items, express, fees, promo, credit, club benefits), quote line items for custom pieces, idempotent checkout.
2. Slot capacity reservation with expiry; delivery date calculation by service turnaround.
3. Order creation + state machine enforcement (5.6) + order events; cancellation rules and fees; reschedule.
4. Promotions and referrals engine with usage limits and abuse checks (device + phone).
5. Wallet: double-entry ledger, top-ups, cashback, auto top-up, refunds to wallet/source.
6. Payments module with adapters: card gateway (tokenisation, 3-D Secure, webhooks with signature verification), JazzCash, Easypaisa, Apple Pay / Google Pay (via gateway if supported), COD; reconciliation job; failure/retry flows; sandbox credentials from env.
7. Club memberships (recurring billing via gateway or manual renewals with reminders).
8. Receipts (PDF + email) and invoice numbers.
9. Wire the **customer app and customer web** to the real API for: auth, profile, addresses (Places + Geocoding with server-side zone check), catalog, basket, slots, promos, checkout, payments, wallet, orders list/detail. Keep MSW only for tests.
10. Tests: pricing matrix (every fee/promo combination), state machine transitions, payment webhooks (valid/invalid signature, duplicate), wallet ledger balancing.
**Definition of done:** a real order can be placed and paid on staging from the iOS app, Android app and web; totals always come from the server; tests green.

### PHASE 8 — Operations: partners, KYC, dispatch, realtime, notifications
**Goal:** the full physical workflow works end to end with real devices.
**Tasks**
1. Rider registration API: KYC uploads, CNIC format + uniqueness check, verification adapter (face match, CNIC check) with a manual-review fallback; application status; approve / decline (reason) / ban / restore with audit and push.
2. Laundry partners: invites, shops, staff accounts, capacity, order intake, stage updates, mark done.
3. Dispatch: assignment (manual + auto-assign using distance from PostGIS, rider load, rating, zone), reassignment, task queue for riders (pickup, drop at laundry, collect from laundry, deliver).
4. Realtime gateway (Socket.IO + Redis adapter, JWT auth on connect, rooms per order/rider/admin): rider GPS stream (throttled, stored with retention policy), order status events, chat messages, admin live dispatch map.
5. Proofs: bag tag scan, item counts with customer confirmation on mismatch, photos, delivery code verification, COD collection.
6. Chat with masked contact (in-app chat; masked calling via a provider if available, else call through support).
7. Notifications: Expo Push (customers, partners, admins) with templates and deep links, SMS fallback for critical events, in-app notification centre, preference settings; iOS Live Activity / Android ongoing notification for active orders.
8. Tickets/claims, ratings and tips (tips credited to rider earnings).
9. Wire the **partner app** and the realtime parts of the **customer app** (tracking, chat, push) to the real API.
10. Tests: dispatch algorithm, KYC state transitions, socket auth, delivery code verification, background location on a real Android and iPhone.
**Definition of done:** on staging, a full loop works on real devices: customer orders → admin/auto assigns → rider picks up with counts → laundry processes and marks done → rider collects and delivers with the code → customer rates and tips; all live updates arrive.

### PHASE 9 — Admin and analytics backend; finish all integrations
**Goal:** admin app and admin web fully live; every number is real.
**Tasks**
1. Admin APIs: orders management, dispatch, riders, partners, customers, catalog (create/edit/hide, image upload), custom quotes, promotions, settings (zones with polygon editor, slots, fees, club plans, commission, policies, content, app version/force update), admin users and roles, audit log.
2. Analytics: event pipeline (server events + PostHog), aggregated reporting tables/materialised views, insights endpoints (revenue, orders by hour, service mix, areas, funnel, repeat rate, AOV, turnaround, ratings, leaderboards), date ranges, CSV/PDF export.
3. Finance: daily close, payment-method breakdown, cash-with-riders and deposits, partner payouts and rider earnings (BullMQ scheduled jobs + approval step), refunds, gateway fee tracking, wallet liability, full ledger views, exports.
4. Wire the **admin app** and **admin web** to the real API; remove remaining mocks from production builds.
5. Urdu translations complete for all apps (review by a native speaker; owner provides).
6. Tests: report correctness against seeded data, permission matrix (Operations vs Finance vs Support), export files.
**Definition of done:** every admin screen shows live staging data; finance reports reconcile with the ledger; no mock data in production builds.

### PHASE 10 — Hardening, QA, release and handover
**Goal:** secure, tested, observable, published.
**Tasks**
1. Security review against OWASP ASVS (API) and MASVS (mobile): auth flows, IDOR checks on every route, rate limits, input validation, file upload safety, secrets, dependency audit (`pnpm audit` clean of high/critical), certificate pinning decision, jailbreak/root detection decision, data retention and deletion (KYC images, GPS history).
2. Privacy & compliance for Pakistan: privacy policy and terms (owner/legal to approve), consent for location/camera/KYC, data minimisation, account deletion in app (required by Apple and Google), PCI scope kept minimal by never touching raw card numbers.
3. Testing: unit coverage targets on money/state logic (≥ 90%), API e2e, Playwright web E2E, Maestro mobile E2E for the main flows, load test (k6) on order placement, realtime and auth; accessibility audit (VoiceOver, TalkBack); RTL Urdu pass; low-end Android performance pass.
4. Observability: Sentry release health, alerts (error rate, payment failures, webhook failures, queue backlog), uptime monitors, dashboards, log retention.
5. CI/CD: preview builds per PR (web on Vercel, mobile via EAS Update channels), staging → production promotion, database migration safety checks, backups and restore drill.
6. App stores: EAS Build/Submit for 3 apps; Play Store target SDK at the current required level; store listings (EN + UR), screenshots from the real apps, privacy labels / data safety forms, review notes and demo accounts. Decide with the owner: new Dhulai listings (recommended) or update the old Android listing (needs the old keystore or a Play App Signing upload-key reset).
7. Production launch checklist: domains (`dhulai.pk`, `api.dhulai.pk`, `admin.dhulai.pk` or `/admin`), DNS, SSL, email sender domain (SPF/DKIM/DMARC), payment gateway live credentials, SMS sender ID, Google Maps keys restricted per app/bundle/domain, push certificates, seed production settings and zones.
8. Documentation and handover: `README`, architecture, runbooks (incident, payment failure, rider ban appeal, refund), admin user guide, how to release, how to rotate secrets, environment variables list.
**Definition of done:** production is live; all three apps submitted/approved; monitoring and alerts active; documentation complete; a final report listing everything delivered.

---

## 7. Things to ask the owner (collect answers in Phase 1, keep in `docs/DECISIONS.md`)
- Bundle IDs / package names and whether to reuse the old Android listing.
- Domain names.
- Hosting preference and budget.
- Card payment gateway, JazzCash and Easypaisa merchant accounts.
- SMS provider and sender ID.
- Identity-verification provider for CNIC + face match (or manual review only at launch).
- Club plan prices, delivery fees, commission %, cancellation and damage policies.
- Urdu translation reviewer.
- Apple Developer and Google Play accounts (owner's organisation).

Until an answer arrives, use the defaults in this file and adapters with dev implementations, and list the open item in the phase report.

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
