# Code structure

How code is organised in this repo (master prompt §3.1). Follow it for every new file. ESLint enforces the layer rules, and CI runs them.

## Rules that apply everywhere

- **Group by feature**, not by file type. Everything for one feature (orders, basket, tracking…) lives in one folder.
- **One responsibility per file.** About 250 lines per file and 50 per function at most; split when bigger.
- **One direction of imports:** routes → features → shared → packages.
  - A feature may import its own files, shared code and packages.
  - A feature may import **another feature only through its `index.ts`**.
  - Shared code (`components`, `hooks`, `lib`, `providers`, `constants`, `types`) never imports a feature.
  - Packages never import from an app.
- **No business logic in screens.** Screens compose UI; logic goes in hooks and services; API calls only in `api/` files.
- **Naming:**
  - folders and files in `kebab-case` (`order-card.tsx`);
  - components in `PascalCase`; hooks as `useThing` in `use-thing.ts`;
  - constants in `UPPER_SNAKE_CASE`; types in `PascalCase`;
  - Cloud Functions files as `checkout.callable.ts` / `safepay.webhook.ts` / `on-order-write.trigger.ts` / `orders.service.ts` / `orders.repository.ts`.
- **Tests** sit next to the file (`money.test.ts`, `orders.service.test.ts`). Emulator end-to-end and security tests go in `apps/functions/test/`; Security Rules tests next to the rules in `firebase/`.
- **Path aliases:** `@/…` inside an app; `@dhulai/<package>` for packages. No long `../../../` imports.
- **No magic values:** colours, spacing, radius and type come from `@dhulai/tokens`; routes, query keys, storage keys and limits from `constants/`; copy from i18n (from Phase 2).
- **Comments explain why**, not what. Public functions get a short TSDoc.
- **Barrel files** (`index.ts`) only at feature and package boundaries.
- **Formatting is automatic:** Prettier and ESLint on save (`.vscode/settings.json`), in the pre-commit hook and in CI.

## Expo apps (`apps/customer`, `apps/partner`, `apps/admin`)

```
apps/customer/
├─ app/                      Expo Router routes only: thin files that render feature screens
│  ├─ _layout.tsx            fonts, splash, providers
│  └─ index.tsx
├─ src/
│  ├─ features/<feature>/
│  │  ├─ components/  hooks/  api/  screens/  utils/
│  │  ├─ types.ts
│  │  └─ index.ts            the feature's public API
│  ├─ components/            app-wide UI that isn't in packages/ui
│  ├─ hooks/                 e.g. use-app-fonts.ts
│  ├─ lib/                   env, api setup, storage, analytics
│  ├─ providers/             theme-provider.tsx, app-providers.tsx
│  ├─ constants/
│  ├─ types/                 ambient declarations (css, images)
│  └─ global.css             Tailwind entry for NativeWind
├─ assets/images/            generated icons and splash (pnpm brand:assets)
├─ app.config.ts  eas.json  tailwind.config.js  metro.config.js  babel.config.js
└─ README.md
```

## Next.js (`apps/web`)

```
apps/web/src/
├─ app/                      routes, layout.tsx, globals.css, icon.svg, favicon.ico, opengraph-image.png
│                            (marketing)/ (customer)/ admin/ arrive in Phase 5
├─ features/<feature>/       components/ hooks/ api/ server/ types.ts index.ts
├─ components/  lib/  providers/  constants/
```

Server-only code imports `server-only` (for example `src/lib/env.ts`). Client components start with `'use client'` and stay small.

## Cloud Functions (`apps/functions`, from Phase 6)

```
apps/functions/
├─ src/
│  ├─ index.ts               exports function groups (auth, users, catalog, orders, payments …)
│  ├─ config/                params and secrets (defineString / defineSecret), region, start-up checks
│  ├─ common/                guards (auth, role, permission, ownership), rate limit, idempotency,
│  │                         HttpsError mapping, logger, request id, Zod helpers
│  ├─ infrastructure/        firestore, rtdb, storage, fcm, email, safepay (official SDK), crypto, maps
│  └─ modules/<module>/      <name>.callable.ts · <name>.webhook.ts · <name>.trigger.ts ·
│                            <module>.service.ts · <module>.repository.ts · *.test.ts
├─ migrations/               versioned data migration scripts (rule 0.1.9)
├─ test/                     emulator e2e and security (IDOR / wrong role) suites, factories
└─ README.md
firebase/                    firestore.rules · database.rules.json · storage.rules · indexes · rules tests
scripts/seed/                Firestore seed (imports @dhulai/mocks) + verification test
```

Callable / webhook / trigger files are transport only: validate with the contract schema, run the guard, call the service. Service = business rules; repository = Firestore and Realtime Database access (transactions live here); every external provider sits behind an interface in `infrastructure/`. The full module list is in `BACKEND_ARCHITECTURE.md` §6.

The Phase 1 NestJS placeholder in `apps/api` follows the old NestJS layout until Phase 6 removes it; add nothing to it.

## Packages

Each package has `src/`, an `index.ts`, tests, a `README.md` and its own `package.json` with `exports`. Packages ship TypeScript source; `tsc -b` checks them through project references (root `tsconfig.json`).

## Enforcement

- `packages/config/eslint/index.mjs` → `boundaries/dependencies` (routes / feature / shared layers).
- typescript-eslint type-checked rules: no `any`, consistent type imports, no unused variables, `@ts-ignore` banned.
- `--max-warnings=0` in every lint script.
