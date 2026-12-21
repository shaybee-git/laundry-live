# Dhulai

Laundry, dry cleaning and ironing, picked up from your door and back on the slot you choose. This monorepo holds the three Dhulai mobile apps, the website (marketing, customer web app and admin panel) and, from Phase 6, the Firebase backend (Cloud Functions, Security Rules, seed).

> Status: **UI complete against a mock API (Phases 1, 3, 4, 5).** The backend (Phases 6–10) is **Firebase + Safepay**: see `docs/BACKEND_ARCHITECTURE.md` and `DHULAI_MASTER_PROMPT.md` §6. Phase 6 has not started.

## Requirements

| Tool        | Version                                            | Notes                                       |
| ----------- | -------------------------------------------------- | ------------------------------------------- |
| Node.js     | 24 LTS (`.nvmrc`)                                  |                                             |
| pnpm        | 12.29.0                                            | `npm install -g pnpm@12.29.0` (or Corepack) |
| JDK         | 17                                                 | Android builds only                         |
| Android SDK | platform 37, build-tools 37.0.0, NDK 27.1.12297006 | Android builds only; set `ANDROID_HOME`     |
| Xcode       | latest                                             | iOS builds only (macOS)                     |

## Setup

```bash
pnpm install
pnpm dev            # all apps: Metro 8081 / 8082 / 8083, web http://localhost:3000, Phase 1 API placeholder http://localhost:4000/health
```

Each app has a `.env.example`. Copy it to `.env.local` (mobile, web) or `.env` (API placeholder) to override defaults. Development works without any env file. Never commit real values. Server secrets (Safepay, email, encryption keys) never go in env files: they live in Google Cloud Secret Manager from Phase 6.

### Running a mobile app

The apps use an Expo **development client**, not Expo Go. Build and install it once per device or emulator:

```bash
cd apps/customer
npx expo run:android      # or: npx expo run:ios (needs Xcode)
```

After that, `pnpm dev` (or `pnpm --filter @dhulai/customer dev`) serves JavaScript to the installed app.

## Scripts (root)

| Script                              | What it does                                              |
| ----------------------------------- | --------------------------------------------------------- |
| `pnpm dev`                          | Start every app in watch mode (Turborepo)                 |
| `pnpm lint`                         | ESLint in every workspace (zero warnings allowed)         |
| `pnpm typecheck`                    | TypeScript in every workspace                             |
| `pnpm test`                         | Vitest / Jest (packages, apps, API placeholder)           |
| `pnpm build`                        | Build the web app (and the API placeholder until Phase 6) |
| `pnpm format` / `pnpm format:check` | Prettier                                                  |
| `pnpm run doctor`                   | expo-doctor for the three Expo apps                       |
| `pnpm brand:assets`                 | Regenerate logos, icons, splash, favicons and OG image    |

## Repository layout

```
apps/        customer · partner · admin (Expo) · web (Next.js) · api (Phase 1 placeholder → apps/functions in Phase 6)
packages/    tokens · config · contracts · utils · ui · ui-web · api-client · mocks · i18n
design/      prototype/index.html (source of truth for looks) · screens/*.jpg · brand/
docs/        BACKEND_ARCHITECTURE · AUTH_SPEC · PAYMENTS_SAFEPAY · DATA_MODEL · BACKEND_API · COSTS_AND_QUOTAS
             ARCHITECTURE · CODE_STRUCTURE · DECISIONS · SECURITY_NOTES · screenshots/
```

Read `docs/ARCHITECTURE.md` for how the pieces fit, `docs/BACKEND_ARCHITECTURE.md` for the backend, `docs/CODE_STRUCTURE.md` before adding code, and `docs/SECURITY_NOTES.md` for the actions the owner must take on the legacy secrets.

## Contributing

- Conventional Commits (`feat(customer): basket screen`), checked by commitlint.
- The pre-commit hook runs ESLint and Prettier on staged files.
- CI must be green: secret scan, audit, format, lint, typecheck, tests, build, expo-doctor (plus Firebase emulator and rules tests from Phase 6).
