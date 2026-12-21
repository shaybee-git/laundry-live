# @dhulai/web

Dhulai website: marketing pages, customer web app and admin panel (from Phase 5). Next.js 16 App Router with Turbopack, Tailwind CSS 4 and the shared tokens.

## Run

```bash
pnpm dev        # http://localhost:3000
pnpm build && pnpm start
pnpm test:e2e   # Playwright: builds, starts on :3100, runs desktop (1440) + mobile (360)
```

## Environment

`APP_ENV`, `SITE_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_API_MOCKS` (`app`, `server` or `off`; production must be `off`), `NEXT_PUBLIC_MOCK_SERVER_URL`. URLs must use https outside development. See `.env.example`; validated server-side in `src/lib/env.ts`.

## Folders

`src/app/` routes, layout, icons and OG image · `src/features/` feature folders · `src/{providers,constants,lib}` shared. Theme: Light / Dark / System via `src/providers/theme-provider.tsx`, applied before paint by `theme-script.tsx`.

## Routes

| Area         | Paths                                                                                                                                                                                   | Notes                                                                                        |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Marketing    | `/`, `/partners`, `/privacy`, `/terms`, `/refunds`                                                                                                                                      | Static. Lenis + GSAP on these pages only, off under Reduce Motion.                           |
| Customer app | `/app`, `/app/custom`, `/app/basket`, `/app/sign-in`, `/app/sign-up`, `/app/forgot-password`, `/app/reset-password`, `/app/checkout`, `/app/orders`, `/app/orders/[id]`, `/app/account` | Checkout, orders and account need a customer session.                                        |
| Admin panel  | `/admin/sign-in`, `/admin`, `/admin/{orders,dispatch,riders,partners,catalog,finance,customers,promotions,settings,audit}`                                                              | Every page but sign-in needs an admin session; each page also checks the admin's permission. |
| SEO and kit  | `/sitemap.xml`, `/robots.txt`, `/kit`, `/kit/tokens`                                                                                                                                    | `/admin`, private app pages and `/kit` are not indexed.                                      |

`src/proxy.ts` sends signed-out visitors of private pages to the matching sign-in page with a safe `?next=` back.

## Mock sign-in (development only)

With `NEXT_PUBLIC_API_MOCKS=app` the mock runs inside the browser tab, so its data resets on a full page reload.

- Customer: `ayesha.khan@example.com` or `0300 123 4567`, password `Dhulai2026`. Signing in sends no code. **Create account** emails a 6-digit code that fills in by itself; **Forgot password?** offers to open the "emailed" reset link.
- Admin: `hamza@dhulai.pk` (main admin); the emailed code fills in by itself.

The session cookie holds only the mock account ID until Phase 6 moves sessions to Firebase session cookies (`HttpOnly; Secure; SameSite=Strict`) set by a Next.js route handler (`docs/AUTH_SPEC.md` §6).
