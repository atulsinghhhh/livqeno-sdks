import * as api from '../src/index';

// The deprecated Swalvo* names must stay the very same values as their Livqeno*
// replacements, so existing imports and instanceof checks keep working.
describe('deprecated Swalvo* aliases', () => {
  it('are the same values as the Livqeno* exports', () => {
    expect(api.Swalvo).toBe(api.Livqeno);
    expect(api.SwalvoLiveStream).toBe(api.LivqenoLiveStream);
    expect(api.SwalvoPermissionError).toBe(api.LivqenoPermissionError);
    expect(api.SwalvoVideoView).toBe(api.LivqenoVideoView);
    expect(api.bootstrapSwalvoNative).toBe(api.bootstrapLivqenoNative);
    expect(api.isSwalvoPermissionError).toBe(api.isLivqenoPermissionError);
    expect(api.useSwalvoError).toBe(api.useLivqenoError);
  });
});
