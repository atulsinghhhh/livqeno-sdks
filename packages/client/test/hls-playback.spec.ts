import { HlsPlayback } from '../src/live/hls-playback';

function fakeVideo(nativeHls: boolean) {
  const listeners: Record<string, () => void> = {};
  const extra: Record<string, Array<() => void>> = {};
  return {
    src: '',
    canPlayType: (t: string) => (nativeHls && t === 'application/vnd.apple.mpegurl' ? 'maybe' : ''),
    play: jest.fn().mockResolvedValue(undefined),
    addEventListener: (e: string, h: () => void) => {
      listeners[e] = h;
      (extra[e] ??= []).push(h);
    },
    removeAttribute: jest.fn(),
    load: jest.fn(),
    fire: (e: string) => (extra[e] ?? []).forEach((h) => h()),
  };
}

function fakeHlsModule() {
  const instances: any[] = [];
  class Hls {
    static isSupported = () => true;
    static Events = { ERROR: 'hlsError' };
    static ErrorTypes = { NETWORK_ERROR: 'networkError', MEDIA_ERROR: 'mediaError' };
    handlers: Record<string, (e: string, d: unknown) => void> = {};
    loadSource = jest.fn();
    attachMedia = jest.fn();
    startLoad = jest.fn();
    destroy = jest.fn();
    constructor(readonly config: Record<string, unknown>) {
      instances.push(this);
    }
    on(e: string, h: (e: string, d: unknown) => void) {
      this.handlers[e] = h;
    }
  }
  return { mod: { default: Hls }, instances };
}

describe('HlsPlayback', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('plays natively where the browser can (Safari), retrying while the manifest is missing', async () => {
    const loader = jest.fn();
    const video = fakeVideo(true);
    const p = new HlsPlayback('https://cdn/x/master.m3u8', loader);
    await p.attach(video as never);
    expect(video.src).toBe('https://cdn/x/master.m3u8');
    expect(loader).not.toHaveBeenCalled(); // no hls.js download on Safari
    video.src = '';
    video.fire('error');
    jest.advanceTimersByTime(2000);
    expect(video.src).toBe('https://cdn/x/master.m3u8');
  });

  it('uses hls.js elsewhere with live-edge settings, and retries network errors while the stream starts', async () => {
    const { mod, instances } = fakeHlsModule();
    const p = new HlsPlayback('https://cdn/x/master.m3u8', async () => mod as never);
    const video = fakeVideo(false);
    await p.attach(video as never);
    const hls = instances[0];
    expect(hls.config).toMatchObject({ liveSyncDurationCount: 2, maxLiveSyncPlaybackRate: 1.1 });
    expect(hls.loadSource).toHaveBeenCalledWith('https://cdn/x/master.m3u8');
    expect(hls.attachMedia).toHaveBeenCalledWith(video);

    hls.handlers.hlsError('hlsError', { fatal: true, type: 'networkError' });
    jest.advanceTimersByTime(2000);
    expect(hls.loadSource).toHaveBeenCalledTimes(2);

    p.detach();
    expect(hls.destroy).toHaveBeenCalled();
  });

  it('prefers the LL-HLS URL in low-latency mode, and falls back to the standard URL when it fails', async () => {
    const { mod, instances } = fakeHlsModule();
    const p = new HlsPlayback(
      'https://cdn/x/master.m3u8',
      async () => mod as never,
      'https://egress-1/llhls/x/master.m3u8',
    );
    const video = fakeVideo(false);
    await p.attach(video as never);
    expect(instances[0].config).toMatchObject({ lowLatencyMode: true });
    expect(instances[0].loadSource).toHaveBeenCalledWith('https://egress-1/llhls/x/master.m3u8');

    instances[0].handlers.hlsError('hlsError', { fatal: true, type: 'mediaError' });
    await Promise.resolve();
    await Promise.resolve();
    expect(instances[0].destroy).toHaveBeenCalled();
    expect(p.isLowLatency).toBe(false);
    expect(instances[1].config).toMatchObject({ liveSyncDurationCount: 2 });
    expect(instances[1].loadSource).toHaveBeenCalledWith('https://cdn/x/master.m3u8');
  });

  it('native players also start on LL-HLS and drop to the standard URL on error', async () => {
    const video = fakeVideo(true);
    const p = new HlsPlayback('https://cdn/x/master.m3u8', jest.fn(), 'https://egress-1/llhls/x/master.m3u8');
    await p.attach(video as never);
    expect(video.src).toBe('https://egress-1/llhls/x/master.m3u8');
    video.fire('error');
    jest.advanceTimersByTime(2000);
    expect(video.src).toBe('https://cdn/x/master.m3u8');
  });

  it('pins an hls.js rung (top rung first) and returns to ABR on auto', async () => {
    const { mod, instances } = fakeHlsModule();
    const p = new HlsPlayback('https://cdn/x/master.m3u8', async () => mod as never);
    p.setQuality('medium');
    await p.attach(fakeVideo(false) as never);
    expect(instances[0].config).toMatchObject({ startLevel: 1 });
    p.setQuality('low');
    expect(instances[0].currentLevel).toBe(2);
    p.setQuality('auto');
    expect(instances[0].currentLevel).toBe(-1);
  });

  it('sends the watch-time beacon only while the video is playing, and stops on detach', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    (global as unknown as { fetch: unknown }).fetch = fetchMock;
    const { mod } = fakeHlsModule();
    const p = new HlsPlayback('https://cdn/x/master.m3u8', async () => mod as never, null, {
      url: 'https://api/v1/live-streams/playback/heartbeat',
      token: 'tok',
      intervalSec: 30,
    });
    const video = { ...fakeVideo(false), paused: true, ended: false, readyState: 4 };
    await p.attach(video as never);
    jest.advanceTimersByTime(30_000);
    expect(fetchMock).not.toHaveBeenCalled(); // paused
    video.paused = false;
    jest.advanceTimersByTime(30_000);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api/v1/live-streams/playback/heartbeat',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ token: 'tok' }) }),
    );
    p.detach();
    jest.advanceTimersByTime(60_000);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('explains how to fix a missing hls.js', async () => {
    const p = new HlsPlayback('https://cdn/x/master.m3u8', async () => {
      throw new Error('Cannot find module');
    });
    await expect(p.attach(fakeVideo(false) as never)).rejects.toThrow(/npm install hls\.js/);
  });

  describe('retry budget and end detection', () => {
    const URL = 'https://cdn/x/master.m3u8';

    it('backs off between attempts instead of polling every 2 s', async () => {
      const { mod, instances } = fakeHlsModule();
      const p = new HlsPlayback(URL, async () => mod as never);
      await p.attach(fakeVideo(false) as never);
      const hls = instances[0];
      const fail = () => hls.handlers.hlsError('hlsError', { fatal: true, type: 'networkError' });

      fail();
      jest.advanceTimersByTime(1999);
      expect(hls.loadSource).toHaveBeenCalledTimes(1);
      jest.advanceTimersByTime(1); // 2000 ms: first retry
      expect(hls.loadSource).toHaveBeenCalledTimes(2);

      fail();
      jest.advanceTimersByTime(2999); // 2000 * 1.5 = 3000 ms for the second
      expect(hls.loadSource).toHaveBeenCalledTimes(2);
      jest.advanceTimersByTime(1);
      expect(hls.loadSource).toHaveBeenCalledTimes(3);
    });

    it('gives up as unavailable after a stream that played keeps failing, and stops polling', async () => {
      const { mod, instances } = fakeHlsModule();
      const p = new HlsPlayback(URL, async () => mod as never);
      const ended = jest.fn();
      p.onEnded = ended;
      const video = fakeVideo(false);
      await p.attach(video as never);
      const hls = instances[0];
      video.fire('playing'); // it did play

      for (let i = 0; i < 10; i++) {
        hls.handlers.hlsError('hlsError', { fatal: true, type: 'networkError' });
        jest.advanceTimersByTime(20_000);
      }
      expect(ended).not.toHaveBeenCalled(); // the 10th retry has just run
      hls.handlers.hlsError('hlsError', { fatal: true, type: 'networkError' });
      expect(ended).toHaveBeenCalledWith('unavailable');
      expect(ended).toHaveBeenCalledTimes(1);
      expect(hls.destroy).toHaveBeenCalled();

      const loads = hls.loadSource.mock.calls.length;
      jest.advanceTimersByTime(10 * 60_000);
      expect(hls.loadSource.mock.calls.length).toBe(loads); // no more polling
    });

    it('progress resets the budget: only an unbroken run of failures gives up', async () => {
      const { mod, instances } = fakeHlsModule();
      const p = new HlsPlayback(URL, async () => mod as never);
      const ended = jest.fn();
      p.onEnded = ended;
      const video = fakeVideo(false);
      await p.attach(video as never);
      const hls = instances[0];
      video.fire('playing');
      for (let round = 0; round < 5; round++) {
        for (let i = 0; i < 6; i++) {
          hls.handlers.hlsError('hlsError', { fatal: true, type: 'networkError' });
          jest.advanceTimersByTime(20_000);
        }
        video.fire('playing'); // recovered
      }
      expect(ended).not.toHaveBeenCalled();
    });

    it('waits much longer while the stream has never played (it may still be starting)', async () => {
      const { mod, instances } = fakeHlsModule();
      const p = new HlsPlayback(URL, async () => mod as never);
      const ended = jest.fn();
      p.onEnded = ended;
      await p.attach(fakeVideo(false) as never);
      const hls = instances[0];

      for (let t = 0; t < 4 * 60_000; t += 15_000) {
        hls.handlers.hlsError('hlsError', { fatal: true, type: 'networkError' });
        jest.advanceTimersByTime(15_000);
      }
      expect(ended).not.toHaveBeenCalled(); // 4 minutes in, still within the 5 minute budget
      jest.advanceTimersByTime(90_000);
      hls.handlers.hlsError('hlsError', { fatal: true, type: 'networkError' });
      expect(ended).toHaveBeenCalledWith('unavailable');
    });

    it("reports 'ended' when playback reaches the end of the playlist, once", async () => {
      const { mod } = fakeHlsModule();
      const p = new HlsPlayback(URL, async () => mod as never);
      const ended = jest.fn();
      p.onEnded = ended;
      const video = fakeVideo(false);
      await p.attach(video as never);

      video.fire('ended');
      video.fire('ended');

      expect(ended).toHaveBeenCalledTimes(1);
      expect(ended).toHaveBeenCalledWith('ended');
    });

    it('native playback: backs off, and gives up after a played stream keeps erroring', async () => {
      const video = fakeVideo(true);
      const p = new HlsPlayback(URL, jest.fn());
      const ended = jest.fn();
      p.onEnded = ended;
      await p.attach(video as never);
      video.fire('playing');
      for (let i = 0; i < 10; i++) {
        video.fire('error');
        jest.advanceTimersByTime(20_000);
      }
      video.fire('error');
      expect(ended).toHaveBeenCalledWith('unavailable');
    });

    it('never reports after detach, and a fresh attach starts a fresh budget', async () => {
      const { mod, instances } = fakeHlsModule();
      const p = new HlsPlayback(URL, async () => mod as never);
      const ended = jest.fn();
      p.onEnded = ended;
      const video = fakeVideo(false);
      await p.attach(video as never);
      p.detach();
      video.fire('ended');
      expect(ended).not.toHaveBeenCalled();

      await p.attach(video as never);
      video.fire('ended');
      expect(ended).toHaveBeenCalledWith('ended');
      expect(instances.length).toBe(2);
    });
  });
});
