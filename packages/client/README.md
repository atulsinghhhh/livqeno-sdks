# @livqeno/live

Livqeno for the browser, with RTC and chat behind one object.

Part of [Livqeno](https://livqeno.com), managed real-time communication infrastructure.

This is a **facade, not a third implementation**: `livqeno.rtc` is a real
`RTCClient` from [`@livqeno/rtc`](https://www.npmjs.com/package/@livqeno/rtc)
and `livqeno.chat` is a real `ChatClient` from
[`@livqeno/chat`](https://www.npmjs.com/package/@livqeno/chat). Every
method, event and type documented for those packages applies here
unchanged, because they *are* those objects.

> **Only want calls?** Use `@livqeno/rtc` directly — it pulls in no
> messaging code. This package is for apps that want both planes without
> wiring two clients, and it mirrors the shape `@livqeno/react-native`
> gives mobile, so the same mental model works on both.

## Install

```bash
npm install @livqeno/live
```

## Use

RTC and chat credentials are independent, so supply whichever planes your
app actually uses:

```ts
import { Livqeno } from '@livqeno/live';

new Livqeno({ token, endpoint });                        // calls only
new Livqeno({ chatToken, chatApiUrl });                  // messaging only
new Livqeno({ token, endpoint, chatToken, chatApiUrl }); // both
```

```ts
const livqeno = new Livqeno({ token, endpoint, chatToken, chatApiUrl });

const room = await livqeno.join('room_123');
await room.enableCamera();

await livqeno.chat!.connect({ room: 'room_123' });
await livqeno.chat!.sendMessage({ text: 'Hello' });
```

Every value comes from your backend's token-mint response — none should be
hand-constructed.

### Live streaming

`livqeno.live` is available on every instance regardless of the credentials
the instance was built with: host, co-host and viewer tokens are minted
per stream, per role, by your backend.

```ts
const stream = await livqeno.live.join(credentials);
if (stream.isHost) await stream.room.enableCamera();
```

## Exports

`Livqeno`, `createLivqeno`, `LiveStream`, `joinLiveStream`, plus re-exported
`Room`, `RTCClient`, `ChatClient`, `ChatMessage`, `RTCError` types for
convenience.

## Documentation

- [Browser SDK reference](https://docs.livqeno.com/sdk) · [Chat SDK](https://docs.livqeno.com/chat)
- Runnable example: [`examples/rtc-chat`](https://github.com/atulsinghhhh/livqeno-sdks/tree/main/examples/rtc-chat)

## License

MIT
