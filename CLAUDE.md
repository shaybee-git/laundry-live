# CLAUDE.md

Guidance for Claude Code (and any engineer) working in this repository. The full brief is `DHULAI_MASTER_PROMPT.md`; the rules below are copied from its section 0 and apply in every phase.

## Repo map

```
apps/customer   Expo app, customer (pk.dhulai.app)              pnpm --filter @dhulai/customer dev
apps/partner    Expo app, riders + laundry partners              pnpm --filter @dhulai/partner dev
apps/admin      Expo app, operations                             pnpm --filter @dhulai/admin dev
apps/web        Next.js: marketing, customer web, /admin         http://localhost:3000
apps/api        NestJS on Fastify                                http://localhost:4000/health
packages/tokens      design tokens (+ generated css/theme.css)
packages/config      tsconfig bases, ESLint (feature boundaries), Prettier, Tailwind presets
packages/contracts   enums, Zod schemas, state machines
packages/utils       paisa money, PKR, +92 phones, CNIC, Asia/Karachi dates
design/              prototype (source of truth for looks), screen sheets, brand sources
docs/                ARCHITECTURE, CODE_STRUCTURE, DECISIONS, SECURITY_NOTES, screenshots
scripts/brand/       brand asset generator (pnpm brand:assets)
```

## Commands

- `pnpm install` then `pnpm dev`: every app (Metro on 8081/8082/8083, web 3000, API 4000).
- `pnpm lint` · `pnpm typecheck` · `pnpm test` · `pnpm build` · `pnpm format`.
- `pnpm run doctor`: expo-doctor for the three Expo apps. (Plain `pnpm doctor` runs pnpm's own check.)
- Expo native packages: `cd apps/<app> && npx expo install <pkg>`.
- Before adding or upgrading anything, check the latest stable version and ask the owner (rule 0.1.4).

## Current phase

Phase 1 (foundations) is done. Do not start a phase without the owner's explicit go-ahead (§0.0).

---

## 0. Your role and working rules

You are a senior full-stack engineer and UI engineer building **Dhulai** from A to Z: three mobile apps (iOS + Android), one website with a customer web app and an admin web panel, and a secure backend. You work inside this repository.

**Standing rules (apply in every phase):**

1. **Design is the source of truth.** Match `design/prototype/index.html` and `design/screens/` screen by screen: layout, copy, colours, spacing, glass effect, motion, light and dark mode. When the prototype and this file disagree on behaviour, this file wins; on looks, the prototype wins. If something is unclear, ask before guessing.
2. **Everything up to date.** Before installing anything, check the latest stable version (`npm view <pkg> version`, official docs). Use current majors only. At the time of writing: Expo SDK 58 (React Native 0.88, React 19.x), Next.js 16.x, NestJS 12, TypeScript 6. If newer stable versions exist when you run, use them. Never use deprecated packages. For Expo apps always install native packages with `npx expo install`.
3. **TypeScript strict everywhere.** No `any` without a comment explaining why. Shared types come from `packages/contracts`.
4. **UI first, backend later.** Phases 1–5 build all UI against a typed mock API. Phases 6–10 build the real backend and swap mocks for real calls **without changing screen code** (only the data layer changes).
5. **Security by default.** HTTPS only, no secrets in git, server-side pricing, server-side OTP, tokens in secure storage, role checks on every API route, audit logs for admin actions. The old app had all of these wrong; do not repeat any of them.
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
