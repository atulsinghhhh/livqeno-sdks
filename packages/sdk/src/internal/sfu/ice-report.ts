/**
 * What the SDK can say, without leaking anything, about why a media connection
 * did not come up: which kinds of ICE server it was given and what kinds of
 * candidate it actually gathered. Sent with the `media_connect_stalled` and
 * `connection_failed` telemetry events.
 *
 * Counts and kinds only. Never a hostname, an IP address, a credential, or a
 * candidate line: those are personal data or secrets.
 */

export type LocalCandidateType = 'host' | 'srflx' | 'prflx' | 'relay';

export interface IceReport {
  /** Kinds of ICE server configured, e.g. `['stun', 'turn:udp', 'turn:tcp', 'turns:tcp']`. Empty means none were given. */
  iceServerSchemes: string[];
  /** Local candidates gathered so far, by type. `relay: 0` with TURN configured means the relay was never allocated. */
  localCandidates: Record<LocalCandidateType, number>;
  iceGatheringState?: string;
}

export function emptyCandidateCounts(): Record<LocalCandidateType, number> {
  return { host: 0, srflx: 0, prflx: 0, relay: 0 };
}

/** Counts one gathered candidate. Anything of an unknown type is ignored rather than guessed at. */
export function countLocalCandidate(counts: Record<LocalCandidateType, number>, type: string | null | undefined): void {
  if (type === 'host' || type === 'srflx' || type === 'prflx' || type === 'relay') {
    counts[type] += 1;
  }
}

/** Reduces ICE server URLs to their kind, dropping host, port and credentials. */
export function summarizeIceServerSchemes(servers: readonly { urls: string | string[] }[]): string[] {
  const kinds = new Set<string>();
  for (const server of servers) {
    const urls = Array.isArray(server.urls) ? server.urls : [server.urls];
    for (const raw of urls) {
      const url = String(raw).trim().toLowerCase();
      if (url.startsWith('stuns:') || url.startsWith('stun:')) {
        kinds.add('stun');
      } else if (url.startsWith('turns:')) {
        kinds.add(url.includes('transport=udp') ? 'turns:udp' : 'turns:tcp');
      } else if (url.startsWith('turn:')) {
        kinds.add(url.includes('transport=tcp') ? 'turn:tcp' : 'turn:udp');
      }
    }
  }
  return [...kinds].sort();
}
