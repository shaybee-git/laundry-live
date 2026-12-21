# @dhulai/contracts

Zod schemas, TypeScript types, enums and state machines shared by the apps, the Cloud Functions and the seed scripts. Later phases add every entity and operation schema here; every callable function validates its request and response with them (`docs/BACKEND_API.md`).

Now:

- `OrderStatus`, `ORDER_FLOW`, `ORDER_TRANSITIONS`, `canTransitionOrder`, `assertOrderTransition` (master prompt §5.6; side-state rules are provisional, see `docs/DECISIONS.md` T11)
- `QuoteStatus` (custom items), `RiderApplicationStatus`, `AccountStatus` with their transitions
- `transitionRecordSchema(status)`: actor, time, location, reason for every transition

Scripts: `pnpm test` · `pnpm typecheck` · `pnpm lint`.
