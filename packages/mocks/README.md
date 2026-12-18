# @dhulai/mocks

Mock `/v1` API for Phases 3–5, so every screen can be built and tested before the real
NestJS API exists (Phases 6–10). Screens never import this package; only each app's data
layer does, so switching to the real API changes no screen code.

- `src/handlers/` – MSW request handlers, one file per area. Every request body and query is
  validated with the schemas in `@dhulai/contracts`, and every response is checked against its
  contract before it is returned.
- `src/db/seed.ts` – Lahore sample data from the prototype (items, prices, zones, addresses,
  orders in several states, rider, chat, wallet, club, FAQs). Prices are placeholders.
- `src/db/pricing.ts` – the §5.5 business rules (delivery fee, express, promos, credit, slots,
  delivery date) as the server will run them. Apps only display what comes back.
- `src/db/store.ts` – the in-memory database; `resetMockState()` restores the seed.
- `src/mock-fetch.ts` – `mockFetch`, a `fetch` that answers from the handlers in-process
  (React Native has no service worker). `setMockOptions()` changes latency and failure rate.

## Testing notes

- Sign in with any Pakistani mobile number; the code is **4821**. The code is checked in the
  mock "server" and never appears in a response.
- A custom piece is quoted by a simulated admin 15 seconds after it is added.
- Live tracking takes 22 seconds from the moment the tracking screen first opens.
- The rider answers chat messages after a short typing pause.

## Scripts

`pnpm test` (Vitest) · `pnpm typecheck` · `pnpm lint`
