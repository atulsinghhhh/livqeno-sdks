# @livqeno/cli

Livqeno from the terminal — manage projects, API keys, rooms and live
streams, and wire up a local app for RTC development.

Part of [Livqeno](https://livqeno.com), managed real-time communication infrastructure.

## Install

```bash
npm install -g @livqeno/cli
```

Or run it without installing:

```bash
npx @livqeno/cli --help
```

## Use

```bash
livqeno login                    # authenticate
livqeno whoami                   # who am I, against which deployment
livqeno projects create my-app   # create a project
livqeno keys create              # mint an API key for it
livqeno init                     # scaffold Livqeno into the app in this directory
livqeno dev                      # run against a local stack
```

Inspect a running deployment:

```bash
livqeno rooms list
livqeno connections list
livqeno rtc servers list         # the SFU fleet
livqeno diagnostics
livqeno errors list
livqeno logs
livqeno status
```

`livqeno <command> --help` documents each group. Also: `chat`, `streams`,
`sdk`, `config`, `version`, `logout`.

## Self-hosting

Point the CLI at your own deployment rather than the default:

```bash
livqeno config set apiUrl https://api.your-livqeno-deployment.example
livqeno config get apiUrl
livqeno config list
```

`livqeno config` stores local CLI preferences only — never secrets.

## Headless use and configuration

| Variable | Purpose |
| --- | --- |
| `LIVQENO_TOKEN` | Session token for CI and machines without a browser (beats stored credentials) |
| `LIVQENO_API_URL` | Overrides the configured API URL for one process |
| `LIVQENO_DASHBOARD_URL` | Dashboard origin used by `livqeno login` |
| `LIVQENO_CONFIG_DIR` | Where the CLI keeps its files (default `~/.livqeno`) |

`livqeno init` links a directory to a project through a `livqeno.json` file
(safe to commit).

The older names still work, so existing CI jobs and checked-out projects need no
change: `SWALVO_*` and `RAVEN_*` environment variables (precedence `LIVQENO_*` >
`SWALVO_*` > `RAVEN_*`; `RAVEN_*` prints a deprecation notice), `~/.swalvo` and
`~/.raven` for stored files, `swalvo.json` and `raven.json` for the project link,
and the `swalvo` command.

## Upgrading from the `raven` CLI

The CLI was renamed from `raven` to `livqeno`. The `raven` command still
works for now and prints a deprecation notice; `RAVEN_*` environment
variables are still read (with a one-time warning), an existing
`~/.raven` directory is read when `~/.livqeno` has no file yet, and a
directory's `raven.json` is used when it has no `livqeno.json`. Nothing is
moved or deleted for you.

## Documentation

- [CLI reference](https://docs.livqeno.com/sdk/cli)
- [Walkthrough](https://github.com/atulsinghhhh/livqeno-sdks/blob/main/examples/cli-workflow.md)

## License

MIT
