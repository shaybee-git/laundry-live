# @dhulai/api

Phase 1 placeholder: NestJS 12 on Fastify, ESM, with only a health check.

> **Not the backend.** Dhulai's backend is Firebase + Safepay (`docs/BACKEND_ARCHITECTURE.md`, decision F1). Phase 6 removes this app (with its CI build step and the `nestjs` tsconfig preset) and adds `apps/functions`. Add nothing here.

## Run

```bash
pnpm dev                 # http://localhost:4000/health
pnpm build && pnpm start
pnpm test                # unit (src/**/*.spec.ts) + e2e (test/**/*.e2e-spec.ts)
```

## Environment

`APP_ENV`, `NODE_ENV`, `HOST`, `PORT`, validated at boot by `src/config/env.ts`; the API refuses to start with bad config. See `.env.example`.

## Endpoints

| Method | Path      | Auth   | Purpose                                          |
| ------ | --------- | ------ | ------------------------------------------------ |
| GET    | `/health` | public | liveness: `{ status: "ok", env, uptimeSeconds }` |
