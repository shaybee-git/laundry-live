# @dhulai/web

Dhulai website: marketing pages, customer web app and admin panel (from Phase 5). Next.js 16 App Router with Turbopack, Tailwind CSS 4 and the shared tokens.

## Run

```bash
pnpm dev        # http://localhost:3000
pnpm build && pnpm start
```

## Environment

`APP_ENV`, `SITE_URL`, `NEXT_PUBLIC_API_URL`. URLs must use https outside development. See `.env.example`; validated server-side in `src/lib/env.ts`.

## Folders

`src/app/` routes, layout, icons and OG image · `src/features/` feature folders · `src/{providers,constants,lib}` shared. Theme: Light / Dark / System via `src/providers/theme-provider.tsx`, applied before paint by `theme-script.tsx`.
