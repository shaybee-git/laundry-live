// Shared mock API for trying the cross-app loop (Phase 4): one store for the
// customer, Partner and Admin apps, so a rider approved in Admin is approved
// in Partner. Development only; listens on this computer's loopback address.
// Phones reach it through `adb reverse tcp:4010 tcp:4010`.
import http from 'node:http';
import { getResponse } from 'msw';
import { MOCK_ORIGIN, handlers, mockBehaviour, resetMockState } from '../src/index.ts';

const PORT = Number(process.env.MOCK_SERVER_PORT ?? 4010);
const HOST = '127.0.0.1';
const MAX_BODY = 64 * 1024;
// The website in development (Next.js on port 3000) calls this server from the browser.
const ALLOWED_ORIGINS = new Set(['http://localhost:3000', 'http://127.0.0.1:3000']);
const CORS_HEADERS = {
  'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'access-control-allow-headers': 'authorization, content-type, idempotency-key, x-request-id',
  'access-control-max-age': '600',
  vary: 'origin',
};

function corsFor(req) {
  const origin = req.headers.origin;
  return origin && ALLOWED_ORIGINS.has(origin)
    ? { ...CORS_HEADERS, 'access-control-allow-origin': origin }
    : {};
}

// A real admin quotes custom pieces in the Admin app, so the simulated one stays off.
mockBehaviour.autoQuote = false;

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error('Body too large'));
        req.destroy();
      } else chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', MOCK_ORIGIN);
  const cors = corsFor(req);
  try {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors).end();
      return;
    }
    if (req.method === 'POST' && url.pathname === '/__reset') {
      resetMockState();
      res.writeHead(204).end();
      return;
    }
    const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : await readBody(req);
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === 'string') headers.set(key, value);
    }
    const request = new Request(url, { method: req.method, headers, body });
    const response =
      (await getResponse(handlers, request)) ??
      Response.json(
        { error: { code: 'NOT_FOUND', message: 'No mock for this route.', requestId: 'mock' } },
        { status: 404 },
      );
    const out = Buffer.from(await response.arrayBuffer());
    res.writeHead(response.status, { ...Object.fromEntries(response.headers), ...cors });
    res.end(out);
    // Method, path and status only: no bodies, phones or codes in the log.
    process.stdout.write(`${req.method} ${url.pathname} ${response.status}\n`);
  } catch (error) {
    res.writeHead(500, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        error: { code: 'INTERNAL', message: 'Mock server error.', requestId: 'mock' },
      }),
    );
    console.error(
      `${req.method} ${url.pathname} failed:`,
      error instanceof Error ? error.message : error,
    );
  }
});

server.listen(PORT, HOST, () => {
  process.stdout.write(
    `Dhulai mock API on http://${HOST}:${PORT} (POST /__reset restores the seed)\n`,
  );
});
