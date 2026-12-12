import * as api from '../src/index';

// The deprecated Swalvo* names must stay the very same values as their Livqeno*
// replacements, so existing imports and instanceof checks keep working.
describe('deprecated Swalvo* aliases', () => {
  it('are the same values as the Livqeno* exports', () => {
    expect(api.SwalvoAttachmentError).toBe(api.LivqenoAttachmentError);
    expect(api.SwalvoChatAuthenticationError).toBe(api.LivqenoChatAuthenticationError);
    expect(api.SwalvoChatConnectionError).toBe(api.LivqenoChatConnectionError);
    expect(api.SwalvoChatError).toBe(api.LivqenoChatError);
    expect(api.SwalvoChatPermissionError).toBe(api.LivqenoChatPermissionError);
    expect(api.SwalvoMessageBlockedError).toBe(api.LivqenoMessageBlockedError);
    expect(api.SwalvoMessageError).toBe(api.LivqenoMessageError);
    expect(api.SwalvoModerationError).toBe(api.LivqenoModerationError);
    expect(api.SwalvoRateLimitError).toBe(api.LivqenoRateLimitError);
    expect(api.SwalvoRoomError).toBe(api.LivqenoRoomError);
    expect(api.SwalvoSlowModeError).toBe(api.LivqenoSlowModeError);
    expect(api.isSwalvoChatError).toBe(api.isLivqenoChatError);
  });
});
