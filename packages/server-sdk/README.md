# @livqeno/server

Livqeno's **backend** SDK — mint short-lived RTC and chat tokens, manage
rooms and live streams, and read connection/error diagnostics.

Part of [Livqeno](https://livqeno.com), managed real-time communication infrastructure.

> **Never import this in a browser.** It holds a permanent project API key.
> The browser gets a short-lived token that *this* SDK mints.

## Install

```bash
npm install @livqeno/server
```

## Use

Identity comes from **your** session — never from the request body, or any
caller can claim to be anyone.

```ts
import { Livqeno } from '@livqeno/server';

const livqeno = new Livqeno({
  apiKey: process.env.LIVQENO_API_KEY!,
  baseUrl: process.env.LIVQENO_API_URL!, // https://api.livqeno.com
});

const grant = await livqeno.tokens.create({ room: roomId, identity: 'user-42' });
// grant = { token, endpoint, iceServers, telemetryUrl, expiresAt, ... }
```

Hand `grant` to your frontend, which passes it to `@livqeno/rtc`.

> **Tokens are subscribe-only by default.** A participant who should send
> camera, microphone or data needs it granted explicitly, or the client's
> `enableCamera()` / `enableMicrophone()` fail with a publish-permission error:
>
> ```ts
> await livqeno.tokens.create({
>   room: roomId,
>   identity: 'user-42',
>   permissions: { publish: true, publishAudio: true, publishVideo: true },
> });
> ```

Moderate a live call, change a participant's metadata, or send a data
message from the server:

```ts
await livqeno.rooms.muteParticipant(roomId, 'alice', { kind: 'audio', muted: true });
await livqeno.rooms.updateParticipantPermissions(roomId, 'alice', { publish: false });
await livqeno.rooms.updateParticipant(roomId, 'alice', { attributes: { hand: 'raised' } });
await livqeno.rooms.sendData(roomId, 'meeting ends in 5 min', { topic: 'system' });
await livqeno.rooms.removeParticipant(roomId, 'alice');
```

Verify a webhook delivery (pass the raw body):

```ts
import { verifyWebhook } from '@livqeno/server';

// Pass the request headers: `swalvo-signature` is checked first, then the
// legacy `raven-signature` header (same value) as a fallback.
const event = verifyWebhook(rawBody, req.headers, process.env.LIVQENO_WEBHOOK_SECRET!);
```

## Errors

```ts
import { LivqenoError, isLivqenoError } from '@livqeno/server';
```

Every failure carries the API's error `code` and the HTTP `statusCode`
(undefined only when the request never reached the API, e.g. a network
error), so you branch on the cause rather than parse a message.

```ts
try {
  await livqeno.tokens.create({ room, identity });
} catch (e) {
  if (isLivqenoError(e) && e.statusCode === 401) { /* bad or revoked API key */ }
}
```

Error codes keep their original `RAVEN_*` prefix (for example
`RAVEN_AUTH_ERROR`) — they are part of the stable wire contract, so match on
them as-is. The full list is in the [error reference](https://docs.livqeno.com/reference/errors).

## Documentation

- [TypeScript backend SDK reference](https://docs.livqeno.com/sdk/typescript)
- [Server SDK security model](https://docs.livqeno.com/production/security)
- Runnable example: [`examples/node-server`](https://github.com/atulsinghhhh/livqeno-sdks/tree/main/examples/node-server)

Python backend? See [Livqeno's Python SDK](https://github.com/atulsinghhhh/livqeno-sdks/tree/main/sdks/python). It is not on PyPI
yet — it will publish as `livqeno-sdk`.

## License

MIT
