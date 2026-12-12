import { LivqenoAdapter, RavenAdapter } from '../src/internal/sfu/livqeno-adapter';

describe('legacy Raven* aliases', () => {
  it('RavenAdapter is the same class as LivqenoAdapter', () => {
    expect(RavenAdapter).toBe(LivqenoAdapter);
  });
});
