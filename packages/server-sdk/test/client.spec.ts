import { Livqeno } from '../src/client';
import { LivqenoError } from '../src/errors';

describe('Livqeno', () => {
  it('throws synchronously when constructed without an apiKey', () => {
    // @ts-expect-error leaving out the required field on purpose
    expect(() => new Livqeno({})).toThrow(LivqenoError);
  });

  it('exposes all documented resources', () => {
    const livqeno = new Livqeno({ apiKey: 'k' });

    expect(livqeno.projects).toBeDefined();
    expect(livqeno.tokens).toBeDefined();
    expect(livqeno.rooms).toBeDefined();
    expect(livqeno.rooms.participants).toBeDefined();
    expect(livqeno.connections).toBeDefined();
    expect(livqeno.errors).toBeDefined();
    expect(livqeno.metrics).toBeDefined();
    expect(livqeno.diagnostics).toBeDefined();
    expect(livqeno.chat).toBeDefined();
    expect(livqeno.liveStreams).toBeDefined();
    expect(livqeno.live).toBeDefined();
  });

  it('exposes livqeno.live as the very same object as livqeno.liveStreams', () => {
    // An alias, not a second implementation: identity is the guarantee that
    // the two spellings can never drift apart.
    const livqeno = new Livqeno({ apiKey: 'k' });

    expect(livqeno.live).toBe(livqeno.liveStreams);
  });

  it('never exposes the API key through JSON.stringify or String() on the client itself', () => {
    const livqeno = new Livqeno({ apiKey: 'rvk_topsecret.value' });

    expect(JSON.stringify(livqeno)).not.toContain('topsecret');
    expect(String(livqeno)).not.toContain('topsecret');
  });

  it('does not automatically read process.env.LIVQENO_API_KEY; apiKey must be passed explicitly', () => {
    const original = process.env.LIVQENO_API_KEY;
    process.env.LIVQENO_API_KEY = 'should-never-be-read-implicitly';
    try {
      // @ts-expect-error omitting the required field on purpose, to prove there's no implicit fallback
      expect(() => new Livqeno({})).toThrow(LivqenoError);
    } finally {
      process.env.LIVQENO_API_KEY = original;
    }
  });
});
