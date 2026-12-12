import * as api from '../src/index';

// The deprecated Swalvo* names must stay the very same values as their Livqeno*
// replacements, so existing imports and instanceof checks keep working.
describe('deprecated Swalvo* aliases', () => {
  it('are the same values as the Livqeno* exports', () => {
    expect(api.Swalvo).toBe(api.Livqeno);
    expect(api.createSwalvo).toBe(api.createLivqeno);
    expect(api.isSwalvoChatError).toBe(api.isLivqenoChatError);
  });
});
