---
"@livqeno/rtc": minor
"@livqeno/chat": minor
"@livqeno/live": minor
"@livqeno/server": minor
"@livqeno/react": minor
"@livqeno/react-native": minor
"@livqeno/cli": minor
---

The SDKs now use Livqeno names throughout. `Livqeno`, `LivqenoRoom`, `LivqenoChatError`, `LivqenoVideoView`, `useLivqeno` and the rest are the primary exports, and every previous `Swalvo*` name (and `Raven*`) remains exported as a deprecated alias of the very same value, so existing imports and `instanceof` checks keep working.

- **React:** CSS classes are now `livqeno-*` and `data-livqeno-*` attributes; the theme variables are `--livqeno-*`, and an existing `--swalvo-*` override is still honoured. Custom CSS written against `.swalvo-*` class selectors needs updating.
- **CLI:** config now lives in `~/.livqeno` and the project link is `livqeno.json`. `~/.swalvo`, `~/.raven`, `swalvo.json` and `raven.json` are still read as fallbacks, and the `swalvo` command stays as an alias. `SWALVO_*` environment variables keep working.
- **Unchanged wire contracts:** the `swalvo-signature`, `swalvo-event-type` and `swalvo-event-id` webhook headers are exactly what the server sends and are not renamed.
