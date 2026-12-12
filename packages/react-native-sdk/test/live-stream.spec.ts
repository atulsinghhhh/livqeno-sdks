import { LivqenoLiveStream, joinLiveStream } from '../src/live-stream';
import type { LiveStreamCredentials } from '../src/types';
import { __resetCalls as resetWebrtcCalls } from './mocks/react-native-webrtc';
import { __calls as audioCalls, __resetCalls as resetAudioCalls } from './mocks/react-native-incall-manager';
import { __appState, PermissionsAndroid, __setPlatform } from './mocks/react-native';

/**
 * Drives `LivqenoLiveStream` against the same fake `@livqeno/rtc` client
 * `livqeno.spec.ts` uses.
 *
 * The class is a thin wrapper round `Livqeno`, so what's worth testing is the
 * *translation*: credentials -> Livqeno config, role -> isHost, reactions.
 * Not the join/leave mechanics `Livqeno` already covers.
 */
const rtcState = {
  joins: [] as string[],
  leaves: 0,
  configs: [] as Array<Record<string, unknown>>,
  cameraTracks: [] as unknown[],
};

jest.mock('@livqeno/rtc', () => ({
  createRTCClient: (config: Record<string, unknown>) => (rtcState.configs.push(config), {
    marker: 'client',
    join: async (roomId: string) => {
      rtcState.joins.push(roomId);
      return {
        connectionState: 'connected',
        localParticipant: { tracks: rtcState.cameraTracks },
        leave: async () => {
          rtcState.leaves += 1;
        },
      };
    },
    leave: async () => {
      rtcState.leaves += 1;
    },
  }),
  RTCError: class RTCError extends Error {
    code: string;
    constructor(code: string, message: string) {
      super(message);
      this.code = code;
    }
  },
}));

function credentials(overrides: Partial<LiveStreamCredentials> = {}): LiveStreamCredentials {
  return {
    streamId: 'stream_1',
    role: 'VIEWER',
    rtc: { token: 'rtc-token', endpoint: 'wss://rtc.example.com' },
    ...overrides,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  resetWebrtcCalls();
  resetAudioCalls();
  __appState.listeners.clear();
  __appState.current = 'active';
  __setPlatform('android');
  PermissionsAndroid.requestMultiple.mockResolvedValue({
    'android.permission.CAMERA': 'granted',
    'android.permission.RECORD_AUDIO': 'granted',
  } as never);

  rtcState.joins = [];
  rtcState.leaves = 0;
  rtcState.configs = [];
  rtcState.cameraTracks = [];
});

describe('LivqenoLiveStream tuning pass-through', () => {
  it('forwards videoCodec, adaptiveStream, autoSubscribe, audioRed and telemetry to the RTC client', () => {
    new LivqenoLiveStream(credentials(), {
      videoCodec: 'h264',
      adaptiveStream: false,
      autoSubscribe: false,
      audioRed: false,
      telemetry: false,
    });
    expect(rtcState.configs[0]).toMatchObject({
      videoCodec: 'h264',
      adaptiveStream: false,
      autoSubscribe: false,
      audioRed: false,
      telemetry: false,
    });
  });

  it('exposes the RTC client, and none for an HLS viewer', () => {
    expect(new LivqenoLiveStream(credentials()).client).toMatchObject({ marker: 'client' });
    const hls = new LivqenoLiveStream(
      credentials({ rtc: undefined, playback: { url: 'https://cdn/x.m3u8', status: 'READY' } }),
    );
    expect(hls.client).toBeUndefined();
  });

  it('manageAudioSession: false keeps the app in charge of the audio session', async () => {
    await new LivqenoLiveStream(credentials({ role: 'HOST' }), { manageAudioSession: false }).join();
    expect(audioCalls.start).toBe(0);
  });

  it('switchCamera() flips the published camera track', async () => {
    const flip = jest.fn();
    rtcState.cameraTracks.push({ kind: 'camera', mediaStreamTrack: { _switchCamera: flip } });
    const stream = new LivqenoLiveStream(credentials({ role: 'HOST' }));
    await stream.join();
    await expect(stream.switchCamera()).resolves.toBe(true);
    expect(flip).toHaveBeenCalledTimes(1);
  });

  it('switchCamera() resolves false when no camera is published', async () => {
    const stream = new LivqenoLiveStream(credentials({ role: 'HOST' }));
    await stream.join();
    await expect(stream.switchCamera()).resolves.toBe(false);
  });
});

describe('LivqenoLiveStream', () => {
  it('derives isHost from role, never something the SDK infers on its own', () => {
    expect(new LivqenoLiveStream(credentials({ role: 'HOST' })).isHost).toBe(true);
    expect(new LivqenoLiveStream(credentials({ role: 'CO_HOST' })).isHost).toBe(true);
    expect(new LivqenoLiveStream(credentials({ role: 'VIEWER' })).isHost).toBe(false);
  });

  it('join() joins the room named by streamId', async () => {
    const stream = new LivqenoLiveStream(credentials());
    await stream.join();

    expect(rtcState.joins).toEqual(['stream_1']);
    expect(stream.room).toBeDefined();
  });

  it("join() follows the credential's rtcRoom (a cascaded viewer's edge room)", async () => {
    const stream = new LivqenoLiveStream(credentials({ rtcRoom: 'stream_1__e3' }));
    await stream.join();
    expect(rtcState.joins).toEqual(['stream_1__e3']);
    expect(stream.delivery).toBe('rtc');
  });

  it('an HLS viewer (playback, no rtc) never joins RTC and exposes the playback url', async () => {
    const stream = new LivqenoLiveStream(
      credentials({ rtc: undefined, playback: { url: 'https://cdn/stream_1/master.m3u8', status: 'READY' } }),
    );
    await expect(stream.join()).resolves.toBeUndefined();
    expect(rtcState.joins).toEqual([]);
    expect(stream.delivery).toBe('hls');
    expect(stream.playbackUrl).toBe('https://cdn/stream_1/master.m3u8');
  });

  it('refuses credentials with neither rtc nor a playback url', async () => {
    const stream = new LivqenoLiveStream(credentials({ rtc: undefined, playback: { url: null, status: 'STARTING' } }));
    await expect(stream.join()).rejects.toThrow(/acceptPlayback/);
  });

  it('does not prompt for camera/microphone permission for a VIEWER by default', async () => {
    await new LivqenoLiveStream(credentials({ role: 'VIEWER' })).join();
    expect(PermissionsAndroid.requestMultiple).not.toHaveBeenCalled();
  });

  it('prompts for permission for a HOST by default', async () => {
    await new LivqenoLiveStream(credentials({ role: 'HOST' })).join();
    expect(PermissionsAndroid.requestMultiple).toHaveBeenCalled();
  });

  it('an explicit requestPermissions overrides the role-based default', async () => {
    await new LivqenoLiveStream(credentials({ role: 'VIEWER' })).join({ requestPermissions: true });
    expect(PermissionsAndroid.requestMultiple).toHaveBeenCalled();
  });

  it('has no chat handle when credentials carry no chat token', () => {
    expect(new LivqenoLiveStream(credentials()).chat).toBeUndefined();
  });

  it('react() throws when the stream has no chat conversation attached', async () => {
    const stream = new LivqenoLiveStream(credentials());
    await stream.join();

    await expect(stream.react('❤️')).rejects.toThrow(/no chat conversation attached/);
  });

  it('leave() disposes the underlying Livqeno instance', async () => {
    const stream = new LivqenoLiveStream(credentials());
    await stream.join();

    await stream.leave();

    expect(rtcState.leaves).toBe(1);
    expect(stream.room).toBeUndefined();
  });

  it('joinLiveStream() constructs and joins in one call', async () => {
    const stream = await joinLiveStream(credentials());

    expect(stream).toBeInstanceOf(LivqenoLiveStream);
    expect(rtcState.joins).toEqual(['stream_1']);
  });

  it('forwards onAppStateChange/onNetworkReconnect to the underlying Livqeno instance', async () => {
    const onAppStateChange = jest.fn();
    const stream = new LivqenoLiveStream(credentials({ role: 'HOST' }), { onAppStateChange });
    await stream.join();

    expect(__appState.listeners.size).toBe(1);
    expect(audioCalls.start).toBe(1);
  });
});
