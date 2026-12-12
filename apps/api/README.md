# @dhulai/api

Dhulai API: NestJS 12 on Fastify, ESM. Phase 1 has only the health check; the real modules arrive from Phase 6.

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
