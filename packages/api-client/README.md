# @dhulai/api-client

The only way the apps talk to the API.

- `src/transport.ts` – `ApiTransport` (base URL, `fetch`, authorization, timeout), `ApiError`
  with the API's error codes, and idempotency keys for money-moving requests.
- `src/client.ts` – `createApiClient(transport)`: one typed function per `/v1` endpoint. Every
  response is parsed with its `@dhulai/contracts` schema. From Phase 6 this file is generated
  from the API's OpenAPI document; the function signatures stay the same.
- `src/react/` – TanStack Query hooks (`useBasket`, `useCheckout`, `useTracking`…) and
  `ApiProvider`. Screens use only these hooks, so moving from the mocks to the real API changes
  the transport in each app's `src/lib`, never screen code.

Rules the hooks enforce:

- Basket edits share one mutation scope, so quick taps are sent in order.
- Checkout, top-ups, Club and tips keep their idempotency key until the call succeeds, so a
  retry or a double tap can never charge twice.
- Private queries wait for `signedIn` from `ApiProvider`.

`pnpm test` runs the client against `@dhulai/mocks`.
