import * as sdk from '../src';
import * as chatEntry from '../src/chat';

describe('deprecated Raven* aliases', () => {
  it('are the very same values as the Livqeno* exports', () => {
    expect(sdk.RavenRoom).toBe(sdk.LivqenoRoom);
    expect(sdk.useRaven).toBe(sdk.useLivqeno);
    expect(sdk.useRavenClient).toBe(sdk.useLivqenoClient);
    expect(sdk.useRavenError).toBe(sdk.useLivqenoError);
    expect(sdk.RavenVideo).toBe(sdk.LivqenoVideo);
    expect(sdk.RavenAudio).toBe(sdk.LivqenoAudio);
    expect(sdk.RavenChat).toBe(sdk.LivqenoChat);
    expect(sdk.RavenLiveStream).toBe(sdk.LivqenoLiveStream);
    expect(sdk.RavenChatError).toBe(sdk.LivqenoChatError);
    expect(sdk.isRavenChatError).toBe(sdk.isLivqenoChatError);
  });

  it('are exported from the chat-only entry too', () => {
    expect(chatEntry.RavenChat).toBe(chatEntry.LivqenoChat);
    expect(chatEntry.RavenChatError).toBe(chatEntry.LivqenoChatError);
  });
});
