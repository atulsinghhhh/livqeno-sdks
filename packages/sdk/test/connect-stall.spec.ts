import { createLogger } from '../src/logger';
import { Room } from '../src/room';
import {
  countLocalCandidate,
  emptyCandidateCounts,
  summarizeIceServerSchemes,
  type IceReport,
} from '../src/internal/sfu/ice-report';
import { FakeAdapter } from './helpers/fake-adapter';

const logger = createLogger('silent');

describe('ICE report helpers', () => {
  it('reduces ICE server URLs to their kind and drops hosts, ports and credentials', () => {
    const kinds = summarizeIceServerSchemes([
      { urls: 'stun:turn.example.com:3478' },
      { urls: 'turn:turn.example.com:3478?transport=udp', username: 'u', credential: 'secret' } as never,
      { urls: ['turn:turn.example.com:3478?transport=tcp', 'turns:turn.example.com:5349?transport=tcp'] },
    ]);

    expect(kinds).toEqual(['stun', 'turn:tcp', 'turn:udp', 'turns:tcp']);
    expect(JSON.stringify(kinds)).not.toMatch(/example|secret|3478|5349/);
  });

  it('reports no kinds when no ICE servers were given', () => {
    expect(summarizeIceServerSchemes([])).toEqual([]);
  });

  it('counts known candidate types and ignores anything else', () => {
    const counts = emptyCandidateCounts();
    for (const type of ['host', 'host', 'srflx', 'relay', undefined, null, 'mystery']) {
      countLocalCandidate(counts, type);
    }
    expect(counts).toEqual({ host: 2, srflx: 1, prflx: 0, relay: 1 });
  });
});

describe('Room — media connection that never comes up', () => {
  const telemetry = () => ({ connectionId: 'conn_test', send: jest.fn() });
  const iceReport = (overrides: Partial<IceReport> = {}): IceReport => ({
    iceServerSchemes: ['stun', 'turn:udp'],
    localCandidates: { host: 2, srflx: 0, prflx: 0, relay: 0 },
    iceGatheringState: 'complete',
    ...overrides,
  });

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  function joinedButNotConnected() {
    const adapter = Object.assign(new FakeAdapter(), {
      getIceReport: () => iceReport(),
      getIceConnectionState: () => 'checking',
      getSignalingState: () => 'stable',
    });
    adapter.connectionState = 'connecting';
    const t = telemetry();
    const room = new Room(adapter, 'room-1', logger, t);
    return { adapter, room, t };
  }

  it('reports it once after 15 s, with states and candidate counts but no addresses', () => {
    const { t } = joinedButNotConnected();

    jest.advanceTimersByTime(14_999);
    expect(t.send).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(t.send).toHaveBeenCalledTimes(1);
    const [type, data] = t.send.mock.calls[0] as [string, Record<string, unknown>];
    expect(type).toBe('media_connect_stalled');
    expect(data).toMatchObject({
      waitedMs: 15_000,
      connectionState: 'connecting',
      iceConnectionState: 'checking',
      signalingState: 'stable',
      iceGatheringState: 'complete',
      iceServerSchemes: ['stun', 'turn:udp'],
      localCandidatesHost: 2,
      localCandidatesSrflx: 0,
      // TURN was configured but no relay candidate was ever gathered: the diagnosis in one field.
      localCandidatesRelay: 0,
    });

    jest.advanceTimersByTime(60_000);
    expect(t.send).toHaveBeenCalledTimes(1);
  });

  it('says nothing when the media connection comes up in time', () => {
    const { adapter, t } = joinedButNotConnected();

    jest.advanceTimersByTime(5_000);
    adapter.setState('connected');
    t.send.mockClear();
    jest.advanceTimersByTime(60_000);

    expect(t.send).not.toHaveBeenCalledWith('media_connect_stalled', expect.anything());
  });

  it('cancels the report when the room ends before the deadline', () => {
    const { adapter, t } = joinedButNotConnected();

    adapter.setState('disconnected');
    t.send.mockClear();
    jest.advanceTimersByTime(60_000);

    expect(t.send).not.toHaveBeenCalledWith('media_connect_stalled', expect.anything());
  });

  it('does not arm for a room that is already connected', () => {
    const adapter = new FakeAdapter();
    adapter.setState('connected');
    const t = telemetry();
    new Room(adapter, 'room-1', logger, t);
    t.send.mockClear();

    jest.advanceTimersByTime(60_000);

    expect(t.send).not.toHaveBeenCalled();
  });

  it('attaches the same diagnostics to connection_failed', () => {
    const { adapter, t } = joinedButNotConnected();

    adapter.setState('failed');

    const failed = t.send.mock.calls.find(([type]) => type === 'connection_failed') as
      [string, Record<string, unknown>] | undefined;
    expect(failed).toBeDefined();
    expect(failed?.[1]).toMatchObject({ iceServerSchemes: ['stun', 'turn:udp'], localCandidatesRelay: 0 });
  });

  it('still reports a stall for an adapter that cannot give an ICE report', () => {
    const adapter = new FakeAdapter();
    adapter.connectionState = 'connecting';
    const t = telemetry();
    new Room(adapter, 'room-1', logger, t);

    jest.advanceTimersByTime(15_000);

    expect(t.send).toHaveBeenCalledWith(
      'media_connect_stalled',
      expect.objectContaining({ connectionState: 'connecting' }),
    );
  });
});
