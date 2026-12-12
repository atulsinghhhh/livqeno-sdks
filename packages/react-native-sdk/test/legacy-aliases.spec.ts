import * as sdk from '../src';

describe('deprecated Raven* aliases', () => {
  it('are the very same values as the Livqeno* exports', () => {
    expect(sdk.Raven).toBe(sdk.Livqeno);
    expect(sdk.RavenLiveStream).toBe(sdk.LivqenoLiveStream);
    expect(sdk.RavenVideoView).toBe(sdk.LivqenoVideoView);
    expect(sdk.useRavenError).toBe(sdk.useLivqenoError);
    expect(sdk.isRavenPermissionError).toBe(sdk.isLivqenoPermissionError);
    expect(sdk.bootstrapRavenNative).toBe(sdk.bootstrapLivqenoNative);
  });

  it('keeps instanceof working across the old and new error names', () => {
    const error = new sdk.RavenPermissionError('camera', 'denied');
    expect(error).toBeInstanceOf(sdk.LivqenoPermissionError);
    expect(sdk.isRavenPermissionError(error)).toBe(true);
  });
});
