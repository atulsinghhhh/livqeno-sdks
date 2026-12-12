import * as api from '../src/index';

// The deprecated Swalvo* names must stay the very same values as their Livqeno*
// replacements, so existing imports and instanceof checks keep working.
describe('deprecated Swalvo* aliases', () => {
  it('are the same values as the Livqeno* exports', () => {
    expect(api.SwalvoAudio).toBe(api.LivqenoAudio);
    expect(api.SwalvoChat).toBe(api.LivqenoChat);
    expect(api.SwalvoChatError).toBe(api.LivqenoChatError);
    expect(api.SwalvoLiveStream).toBe(api.LivqenoLiveStream);
    expect(api.SwalvoRoom).toBe(api.LivqenoRoom);
    expect(api.SwalvoVideo).toBe(api.LivqenoVideo);
    expect(api.isSwalvoChatError).toBe(api.isLivqenoChatError);
    expect(api.useSwalvo).toBe(api.useLivqeno);
    expect(api.useSwalvoClient).toBe(api.useLivqenoClient);
    expect(api.useSwalvoError).toBe(api.useLivqenoError);
  });
});
