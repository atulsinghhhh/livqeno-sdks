# @swalvo/react-native

## 0.1.1

### Minor Changes

- `joinLiveStream` / `SwalvoLiveStream` now accept `videoCodec`, `adaptiveStream`, `autoSubscribe`, `audioRed` and `telemetry` and pass them to the RTC client.
- `SwalvoLiveStream.client` exposes the underlying RTC client (for `createCustomTrack()`); `undefined` for an HLS-only viewer. `Swalvo.rtcClient` is the matching getter.
- `SwalvoLiveStream.switchCamera()` flips between the front and back camera.

## Unreleased

### Major Changes

- Renamed from `@ravenkash/react-native` to `@swalvo/react-native` as part of the Raven/Livqeno → Swalvo rebrand. The client class is now `Swalvo`, with `SwalvoConfig`, `SwalvoAppState`, `SwalvoChatHandle`, `SwalvoLiveStream` (+`SwalvoLiveStreamOptions`), `SwalvoVideoView` (+`SwalvoVideoViewProps`), `SwalvoAudioOutput`, `SwalvoPermissionError` / `SwalvoPermissionKind` / `SwalvoPermissionStatus` / `isSwalvoPermissionError`, `useSwalvoError` and `bootstrapSwalvoNative`. Every `Raven*` name remains exported as a deprecated alias of the same value, so `instanceof` checks keep working; `error.name` now reads `SwalvoPermissionError`. The `livqeno` key in live-stream stage-event metadata is a wire contract and is unchanged.

