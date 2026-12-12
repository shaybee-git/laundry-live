# Architecture

Dhulai is laundry pickup and delivery for Pakistan: three mobile apps, a website (marketing, customer web app and admin panel) and one API, all in this monorepo.

## System overview

```
 ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────────────────┐
 │ apps/customer│ │ apps/partner │ │ apps/admin   │ │ apps/web (Next.js)       │
 │ Expo (iOS +  │ │ riders and   │ │ operations   │ │ marketing · customer web │
 │ Android)     │ │ laundries    │ │ team         │ │ /admin panel             │
 └──────┬───────┘ └──────┬───────┘ └──────┬───────┘ └────────────┬─────────────┘
        │   HTTPS + WebSocket (typed client generated from OpenAPI)│
        └─────────────────┴────────┬───────┴──────────────────────┘
                          ┌────────▼────────┐
                          │ apps/api        │  NestJS 12 on Fastify
                          │ REST /v1, socket│  auth, orders, pricing, dispatch …
                          └──┬─────┬─────┬──┘
                 PostgreSQL+PostGIS  Redis/BullMQ  S3/R2 storage   (Phase 6+)
                 external adapters: SMS · payments · maps · push · email · KYC
```

Phases 1–5 build all the UI against a typed mock API. Phases 6–10 build the real backend and replace the mocks in the data layer only; screen code doesn't change.

## Workspaces

| Path                 | What                                                                                     | Key tech                                                                                |
| -------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `apps/customer`      | Customer app, `pk.dhulai.app`                                                            | Expo SDK 58, React Native 0.88, Expo Router, New Architecture, dev client, NativeWind 4 |
| `apps/partner`       | Partner app for riders and laundry partners, `pk.dhulai.partner`                         | same                                                                                    |
| `apps/admin`         | Admin app, `pk.dhulai.admin`                                                             | same                                                                                    |
| `apps/web`           | Website, customer web app, admin panel                                                   | Next.js 16 (App Router, Turbopack), Tailwind CSS 4                                      |
| `apps/api`           | API                                                                                      | NestJS 12, Fastify, Zod-validated config, Vitest + Supertest                            |
| `packages/tokens`    | Design tokens: colours, type, radius, spacing, shadows, glass, motion                    | TypeScript; generates `css/theme.css` for Tailwind 4                                    |
| `packages/config`    | tsconfig bases, ESLint flat config (with feature boundaries), Prettier, Tailwind presets | ESLint 10, typescript-eslint 8                                                          |
| `packages/contracts` | Enums, Zod schemas and state machines shared by apps and API                             | Zod 4                                                                                   |
| `packages/utils`     | Money in paisa, PKR formatting, +92 phones, CNIC, Asia/Karachi dates                     | TypeScript, Intl                                                                        |

Later phases add `packages/ui`, `ui-web`, `api-client`, `mocks` and `i18n` (master prompt §3), each in the phase that needs it.

## Dependency direction

```
apps/*  ──►  packages/contracts, utils, tokens  ──►  (nothing app-specific)
                          ▲
packages/config  (tooling; reads tokens for the Tailwind presets as a peer)
```

Packages never import from apps. Inside an app: routes → features → shared → packages (see `CODE_STRUCTURE.md`).

## Design tokens flow

```
packages/tokens/src  ──►  THEMES (light/dark)  ──►  CSS variables --dh-*
        │                                            │
        ├─► config/tailwind/native-preset.ts ──► NativeWind classes (mobile; vars() at the root)
        └─► css/theme.css (generated) ──► config/tailwind/web-preset.css ──► Tailwind 4 (web; :root / .dark)
```

A test fails if `css/theme.css` drifts from the token source. Run `pnpm --filter @dhulai/tokens generate` after changing tokens.

## Environments

| Variable set                              | development                 | staging             | production          |
| ----------------------------------------- | --------------------------- | ------------------- | ------------------- |
| Mobile `APP_ENV` (set by the EAS profile) | `.dev` app ID, "(Dev)" name | `.staging` app ID   | store app ID        |
| API URLs                                  | `http://localhost` allowed  | `https://` required | `https://` required |

Each app validates its environment with Zod at start-up or build time and refuses to run with bad config: `app.config.ts` + `src/lib/env.ts` on mobile, `src/lib/env.ts` on web, `src/config/env.ts` on the API. `.env.example` in each app lists every variable. Real values never go in git.

## Order state machine

Defined in `packages/contracts` (master prompt §5.6) and enforced on the server from Phase 7. Main flow: `DRAFT → PLACED → RIDER_ASSIGNED → PICKUP_EN_ROUTE → PICKED_UP → AT_LAUNDRY → WASHING → PRESSING → READY → COLLECT_EN_ROUTE → OUT_FOR_DELIVERY → DELIVERED`. The side states and their allowed entries are a provisional proposal, see `DECISIONS.md` T11.

## Tooling

- **pnpm 12** workspaces, **Turborepo 2** (`lint`, `typecheck`, `test`, `build`, `dev`, `doctor` tasks).
- **Husky + lint-staged** (ESLint + Prettier on staged files), **commitlint** (Conventional Commits).
- **GitHub Actions** (`.github/workflows/ci.yml`): gitleaks secret scan, dependency audit (fails on high/critical), format check, lint, typecheck, tests, web and API build, expo-doctor for the three apps.
