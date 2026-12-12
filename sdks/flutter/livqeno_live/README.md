# livqeno_live

Livqeno Live Streaming for Flutter — join a stream as a host, co-host or
viewer, with the room and the live chat that come with it.

Part of [Livqeno](https://livqeno.com), managed real-time communication infrastructure.

Composes [`livqeno_rtc`](https://pub.dev/packages/livqeno_rtc) and
[`livqeno_chat`](https://pub.dev/packages/livqeno_chat); it adds no media or
messaging stack of its own. `stream.room` is an ordinary `LivqenoRoom` and
`stream.chat` is an ordinary `LivqenoChat`, so every API on both packages
works here unchanged.

## Requirements

- Dart SDK **>= 3.6.0**
- Flutter **>= 3.27.0**

## Install

```yaml
dependencies:
  livqeno_live: ^0.2.1
```

## Use

Host, co-host and viewer credentials are minted per stream, per role, by
your backend.

```dart
import 'package:livqeno_live/livqeno_live.dart';

final stream = await LivqenoLiveStream.join(credentials);

if (stream.isHost) {
  await stream.room.enableCamera();
  await stream.room.enableMicrophone();
}
```

## Documentation

- [Flutter SDK reference](https://docs.livqeno.com/sdk/flutter)
- Runnable example: [`examples/flutter-rtc-chat`](https://github.com/atulsinghhhh/livqeno-sdks/tree/main/examples/flutter-rtc-chat)

## License

MIT
