# Publishing @livqeno/* packages to npm

All eight packages under the `@livqeno` scope are published and versioned
independently. `raven` was the original scope choice, but that npm
username/org was already taken, so package names, docs, examples, and
source imports all use `@livqeno` instead — the npm account actually
verified for this project.

| Package | Path | What it is |
|---|---|---|
| `@livqeno/rtc` | `packages/sdk` | Browser RTC SDK |
| `@livqeno/chat` | `packages/chat-sdk` | Browser chat SDK |
| `@livqeno/live` | `packages/client` | RTC + chat behind one object |
| `@livqeno/react` | `packages/react-sdk` | React hooks/UI for `@livqeno/rtc` |
| `@livqeno/react-native` | `packages/react-native-sdk` | React Native SDK |
| `@livqeno/server` | `packages/server-sdk` | Server-side token/room/diagnostics SDK |
| `@livqeno/cli` | `packages/cli` | `livqeno` CLI binary |

## How a release actually happens

Releases are automated through [changesets](https://github.com/changesets/changesets)
and npm trusted publishing (OIDC — no long-lived `NPM_TOKEN` in CI):

1. A PR that changes a package includes a changeset (`pnpm changeset`)
   describing what changed and at what bump (patch/minor/major).
2. Merging to `main` triggers the **Release** workflow. If unreleased
   changesets exist, it opens/updates a `changeset-release/main` PR that
   bumps the affected `package.json` versions and consumes the changesets
   into that package's changelog.
3. Merging *that* PR runs `changeset publish`, which publishes every
   package whose version moved to npm via trusted publishing, and tags the
   release (e.g. `@livqeno/rtc@0.4.0`).

Packages version **independently** — a patch to the CLI does not bump
`@livqeno/rtc`. See `docs/RELEASE_READINESS_AUDIT.md` for the history of
getting this pipeline working (rotating `NPM_TOKEN` to an Automation
token, then replacing it with trusted publishing entirely) and
`docs/releases.md` for the day-to-day contributor workflow.

## Verifying what's live

```bash
npm view @livqeno/rtc dist-tags.latest
npx @livqeno/cli --help
```

See [docs/releases.md](./docs/releases.md) for the full release steps for npm, PyPI and pub.dev.
