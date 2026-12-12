import { ChatResource } from '../../src/resources/chat';
import type { LivqenoHttpClient } from '../../src/http-client';

describe('ChatResource.getOrCreateDirectConversation()', () => {
  it('POSTs the pair to /v1/chat/conversations/direct and returns the conversation', async () => {
    const conversation = { id: 'c1', publicId: 'conv_1', type: 'DIRECT' };
    const http = { request: jest.fn().mockResolvedValue(conversation) };
    const chat = new ChatResource(http as unknown as LivqenoHttpClient);

    const result = await chat.getOrCreateDirectConversation({ userIds: ['alice', 'bob'] });

    expect(http.request).toHaveBeenCalledWith('/v1/chat/conversations/direct', {
      method: 'POST',
      body: { userIds: ['alice', 'bob'] },
    });
    expect(result).toBe(conversation);
  });

  it('passes metadata through', async () => {
    const http = { request: jest.fn().mockResolvedValue({}) };
    const chat = new ChatResource(http as unknown as LivqenoHttpClient);

    await chat.getOrCreateDirectConversation({ userIds: ['alice', 'bob'], metadata: { source: 'checkout' } });

    expect(http.request).toHaveBeenCalledWith('/v1/chat/conversations/direct', {
      method: 'POST',
      body: { userIds: ['alice', 'bob'], metadata: { source: 'checkout' } },
    });
  });
});
