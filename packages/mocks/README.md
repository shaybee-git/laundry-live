# @dhulai/mocks

Mock `/v1` API for Phases 3–5, so every screen can be built and tested before the Firebase
backend exists (Phases 6–10, `docs/BACKEND_ARCHITECTURE.md`). Screens never import this
package; only each app's data layer does, so switching to Firebase changes no screen code.
This package stays after the switch: tests and the offline demo use it, and the Firestore
catalogue seed (`scripts/seed`, Phase 6) imports its catalogue exports. Do not edit the seed
data to suit the backend; the seed verification test compares Firestore with it.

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

- Accounts use email or mobile number + password; signing in never sends a code. Seeded
  accounts use the password **Dhulai2026** (customer: ayesha.khan@example.com or 0300 123 4567;
  riders and laundry partners: their name or shop name, e.g. bilal.ahmed@example.com,
  sparkle.laundry@example.com). See `src/db/auth-seed.ts`.
- Sign-up emails a 6-digit code, **204821**; nothing is sent by SMS. The code is checked in the
  mock "server" and never appears in a response; dev builds type it in for you.
- Forgot password "emails" a single-use reset link (30 minutes). With no mailbox, dev builds
  offer to open the last link the mock sent (`mockLastEmail`).
- A custom piece is quoted by a simulated admin 15 seconds after it is added.
- Live tracking takes 22 seconds from the moment the tracking screen first opens.
- The rider answers chat messages after a short typing pause.

## Scripts

`pnpm test` (Vitest) · `pnpm typecheck` · `pnpm lint`
