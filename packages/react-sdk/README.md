# @livqeno/react

React hooks and optional UI primitives for [`@livqeno/rtc`](https://www.npmjs.com/package/@livqeno/rtc)
and [`@livqeno/chat`](https://www.npmjs.com/package/@livqeno/chat).
Headless by default — no UI lock-in.

Part of [Livqeno](https://livqeno.com), managed real-time communication infrastructure.

## Install

```bash
npm install @livqeno/react @livqeno/rtc
```

`@livqeno/rtc`, `@livqeno/chat`, `@livqeno/live` and `react` are **peer dependencies**: your app chooses the versions, and
there must be exactly one copy of `@livqeno/rtc` in the tree.

## Use

```tsx
'use client';
import {
  LivqenoRoom,
  useConnectionState,
  useCamera,
  useLocalParticipant,
  ParticipantView,
} from '@livqeno/react';

export function CallPage({ token, endpoint, room }) {
  return (
    <LivqenoRoom token={token} endpoint={endpoint} room={room} fallback={<p>Connecting…</p>}>
      <Call />
    </LivqenoRoom>
  );
}

function Call() {
  const state = useConnectionState();
  const camera = useCamera();
  const local = useLocalParticipant();

  return (
    <>
      <p>Status: {state}</p>
      <button onClick={() => (camera.enabled ? camera.disable() : camera.enable())}>
        Toggle camera
      </button>
      {local && <ParticipantView participant={local} />}
    </>
  );
}
```

## Hooks

`useLivqeno`, `useLivqenoClient`, `useRoom`, `useConnectionState`,
`useCamera`, `useMicrophone`, `useLocalParticipant`,
`useRemoteParticipants`, `useParticipants`, `useLivqenoError`,
`useActiveSpeakers`, `useIsSpeaking`, `useConnectionQuality`,
`useTrackSubscriptionState`, `useE2EEState`.

`<LivqenoRoom>` takes every `createRTCClient` option, including
`e2ee={{ keyProvider: createSharedKeyProvider(passphrase) }}` (re-exported
here), `videoCodec` and `audioRed`.

The hooks are headless; the components are optional. Build your own UI if
you prefer — nothing forces you through `ParticipantView`.

## Prebuilt video UI

A whole call screen in one component, plus every piece on its own:

```tsx
import { LivqenoRoom, VideoConference } from '@livqeno/react';
import '@livqeno/react/video/styles.css'; // optional

<LivqenoRoom token={grant.token} endpoint={grant.endpoint} room={grant.roomName}>
  <VideoConference onLeave={() => router.back()} />
</LivqenoRoom>;
```

Components: `VideoConference`, `PreJoin`, `GridLayout`, `FocusLayout`,
`ParticipantTile`, `ControlBar`, `TrackToggle`, `MediaDeviceMenu`,
`DisconnectButton`, `ChatToggle`, `ConnectionQualityIndicator`,
`RoomAudioRenderer`, `StartAudio`, `Toast`, `ConnectionStateToast`.
Hooks: `useTracks`, `useTrackToggle`, `useScreenShare`, `useMediaDevices`,
`useMediaDeviceSelect`, `useRoomConnectionState`, `useDisconnectButton`,
`usePinnedTracks`, `useChatToggle`, `useAudioPlayback`, `useAudioLevel`.
Unstyled by default (`livqeno-*` classes, `data-*` state); the stylesheet is
themed with CSS variables. See `apps/docs/content/sdk/react-components.mdx`.

## Documentation

- [React SDK reference](https://docs.livqeno.com/sdk/react)
- Runnable example: [`examples/react-video-call`](https://github.com/atulsinghhhh/livqeno-sdks/tree/main/examples/react-video-call)

## License

MIT
