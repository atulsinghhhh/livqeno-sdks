import * as api from '../src/index';

// The deprecated Swalvo* names must stay the very same values as their Livqeno*
// replacements, so existing imports and instanceof checks keep working.
describe('deprecated Swalvo* aliases', () => {
  it('are the same values as the Livqeno* exports', () => {
    expect(api.SWALVO_SIGNATURE_HEADER).toBe(api.LIVQENO_SIGNATURE_HEADER);
    expect(api.Swalvo).toBe(api.Livqeno);
    expect(api.SwalvoError).toBe(api.LivqenoError);
    expect(api.isSwalvoError).toBe(api.isLivqenoError);
  });
});
