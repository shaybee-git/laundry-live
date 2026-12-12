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
  - NestJS files as `orders.controller.ts` / `orders.service.ts` / `orders.module.ts`; DTOs as `create-order.dto.ts`.
- **Tests** sit next to the file (`money.test.ts`, `health.controller.spec.ts`). API end-to-end tests go in `apps/api/test/`.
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

## NestJS (`apps/api`)

```
apps/api/
├─ src/
│  ├─ main.ts  app.module.ts
│  ├─ config/                env.ts (Zod), config.module.ts
│  ├─ common/                guards, decorators, interceptors, filters, pipes (Phase 6)
│  ├─ infrastructure/        prisma, redis, queues, storage, adapters (Phase 6+)
│  └─ modules/<module>/      <module>.controller.ts · .service.ts · .module.ts · .spec.ts · dto/
├─ test/                     e2e and security suites
└─ README.md
```

Controller = HTTP only; service = business rules; repository = database access; every external provider sits behind an adapter interface.

## Packages

Each package has `src/`, an `index.ts`, tests, a `README.md` and its own `package.json` with `exports`. Packages ship TypeScript source; `tsc -b` checks them through project references (root `tsconfig.json`).

## Enforcement

- `packages/config/eslint/index.mjs` → `boundaries/dependencies` (routes / feature / shared layers).
- typescript-eslint type-checked rules: no `any`, consistent type imports, no unused variables, `@ts-ignore` banned.
- `--max-warnings=0` in every lint script.
