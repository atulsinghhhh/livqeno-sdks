# Node.js backend example — `@livqeno/server`

The Phase 10 quickstart: a real Express server that mints RTC tokens for
your frontend, using `@livqeno/server`. `LIVQENO_API_KEY` never leaves this
process — the browser only ever sees a short-lived RTC token.

## Running it

Sign up for a Livqeno Cloud project at the
[dashboard](https://app.livqeno.com) and create an API key from the
project's API Keys tab (or `livqeno keys create` — see `docs/cli.md`).

```bash
cd examples/node-server
npm install     # installs @livqeno/server from npm
LIVQENO_API_KEY=rvk_xxxx.yyyy LIVQENO_API_URL=https://api.livqeno.com npm start
# → Livqeno node-server example listening on http://localhost:8787
```

## Try it

```bash
curl -X POST http://localhost:8787/api/rtc/token \
  -H "Content-Type: application/json" \
  -d '{"room": "<a real room ID from livqeno rooms create>", "identity": "alice"}'
```

Returns the same shape `POST /v1/rooms/:roomId/rtc-tokens` does —
`{ token, endpoint, iceServers, telemetryUrl, expiresAt, ... }` — pass
that straight into `createRTCClient()` from `@livqeno/rtc` on the frontend
(see `examples/video-call`).

## The full flow this demonstrates

```
Browser: fetch('/api/rtc/token', { method: 'POST', body: { room, identity } })
  → this server: livqeno.tokens.create({ room, identity, permissions })
    → Livqeno Control API (authenticated by LIVQENO_API_KEY, never sent to the browser)
      → a short-lived RTC token
  ← back to the browser
Browser: createRTCClient({ token, endpoint, iceServers }).join(room)
```

See `docs/sdk/server/typescript.md` and `docs/security/server-sdk.md` for
the full authorization model and security notes.
