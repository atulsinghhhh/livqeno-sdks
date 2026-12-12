---
"@livqeno/rtc": minor
"@livqeno/react": minor
"@livqeno/react-native": minor
---

**Breaking:** remove the Livqeno Effects integration (camera filters and presets). The Effects product has been discontinued and `@livqeno/effects` is no longer published or depended on.

- `@livqeno/rtc`: `LocalTrack.attachEffects()` and `LocalTrack.detachEffects()` are removed, along with the `@livqeno/effects` dependency. Every other track, room and publishing behavior is unchanged.
- `@livqeno/react`: `useCameraEffects()` and `UseCameraEffectsResult` are removed, as are the re-exports `createEffectsPipeline`, `effectFilters`, `effectPresets`, `isEffectsError`, `EFFECT_SECURITY_LIMITS` and the types `ColorOpParams`, `EffectInstance`, `EffectsError`, `EffectsErrorCode`, `EffectsPipeline`, `FilterConfig`, `Preset`. `@livqeno/effects` is no longer an optional peer dependency.
- `@livqeno/react-native`: the re-exports `createEffectsPipeline`, `filters`, `presets`, `beauty`, `isEffectsError`, `EFFECT_SECURITY_LIMITS`, `EFFECTS_NATIVE_ENGINE_STATUS` and the types `ColorOpParams`, `EffectInstance`, `EffectsError`, `EffectsErrorCode`, `EffectsPipeline`, `EffectsEngineStatus`, `FilterConfig`, `Preset` are removed, and `@livqeno/effects` is no longer a peer dependency. The native effects engine never shipped, so no video behavior changes.

Migration: delete any calls to these APIs and uninstall `@livqeno/effects`. Nothing replaces them.
