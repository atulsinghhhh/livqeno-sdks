# @livqeno/react-native

Livqeno for React Native — real-time video, voice and messaging on iOS and
Android, with the same API as [`@livqeno/live`](https://www.npmjs.com/package/@livqeno/live),
the browser SDK you use in Next.js and other web apps.

Part of [Livqeno](https://livqeno.com), managed real-time communication infrastructure.

Reuses [`@livqeno/rtc`](https://www.npmjs.com/package/@livqeno/rtc)
unmodified: the protocol, reconnection and track handling are the same
code that runs in the browser, not a parallel implementation that drifts.

## Install

```bash
npm install @livqeno/react-native @livqeno/rtc @livqeno/chat
npm install react-native-webrtc react-native-incall-manager
```

Peer dependencies — your app chooses the versions:
`react >= 18`, `react-native >= 0.73`, `react-native-webrtc >= 124`,
`react-native-incall-manager >= 4.2`.

Camera and microphone permissions must be declared in `Info.plist` and
`AndroidManifest.xml`; see the reference below.

## Use

```tsx
import { Livqeno, LivqenoVideoView } from '@livqeno/react-native';

const livqeno = new Livqeno({ token, endpoint, iceServers });

const room = await livqeno.join(roomId);
await room.enableCamera();
await room.enableMicrophone();
```

```tsx
<LivqenoVideoView participant={participant} style={{ flex: 1 }} />
```

`audioRed` (Opus RED, default on) and `videoCodec` (`'vp8' | 'h264'`) pass
through to the RTC client. End-to-end encrypted rooms are **not supported**
yet — react-native-webrtc has no frame cryptor — and `livqeno.join()` fails
with `E2EE_NOT_SUPPORTED` rather than joining a room it could not send to.

### Data messages and metadata

The `Room` is the web SDK's, so data messages v2 and participant metadata
work the same way:

```tsx
await room.sendData(JSON.stringify(msg), { topic: 'chat', destinationIdentities: ['bob'] });
await room.sendData(cursor, { reliable: false }); // lossy, ≤1,200 bytes

useDataReceived(room, (payload, participant, topic) => …, { topic: 'chat' });
const { metadata, attributes } = useParticipantMetadata(participant);
await room.localParticipant.setAttributes({ hand: 'up' }); // needs perms.updateOwnMetadata
```

`participant` is `undefined` for a server-sent message. Data messages are
not end-to-end encrypted.

**Screen-share audio is not supported on React Native.**
react-native-webrtc's `getDisplayMedia` returns a video track only, so
`room.enableScreenShare({ audio: true })` shares video alone. Remote
`screenShareAudio` tracks from web publishers play like any other audio.

### Live streaming

```tsx
import { joinLiveStream } from '@livqeno/react-native';

const stream = await joinLiveStream(credentials);
```

## Exports

`Livqeno`, `LivqenoVideoView` (with `visible` for pausing off-screen video),
`LivqenoLiveStream`, `joinLiveStream`, `runConnectionTest`, the hooks
(`useActiveSpeakers`, `useIsSpeaking`, `useConnectionQuality`,
`useTrackSubscriptionState`, `useDataReceived`, `useParticipantMetadata`
among them), and the
`LivqenoConfig`, `LivqenoChatHandle`, `LivqenoAppState`, `LiveStreamCredentials`,
`LiveStreamRole` types.

## Documentation

- [React Native SDK reference](https://docs.livqeno.com/sdk/react-native)
- Runnable example: [`examples/mobile-rtc-chat`](https://github.com/atulsinghhhh/livqeno-sdks/tree/main/examples/mobile-rtc-chat)

Flutter? See [`livqeno_rtc`](https://github.com/atulsinghhhh/livqeno-sdks/tree/main/sdks/flutter/livqeno_rtc).

## License

MIT
