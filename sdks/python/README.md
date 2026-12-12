# livqeno

Livqeno's official **Python server SDK** — mint short-lived RTC and chat
tokens, manage rooms and live streams, and read connection/error
diagnostics from your own backend.

Livqeno is a managed real-time infrastructure platform: video, voice, chat
and live streaming for your app, without running WebRTC or WebSocket
servers yourself. Learn more: <https://livqeno.com>

> **Backend only.** This package holds a permanent project API key. It must
> never be imported into browser, mobile or any other client-side code. The
> browser talks to Livqeno with a short-lived token that *this* SDK mints.

## Requirements

- Python **3.10+**
- A Livqeno project API key

## Install

```bash
# Not on PyPI yet — see docs/releases.md.
pip install "git+https://github.com/atulsinghhhh/livqeno-sdks.git#subdirectory=sdks/python"
```

Once published: `pip install livqeno`. Import it as `livqeno` —
`from livqeno import Livqeno`.

> **Migrating from `livqeno-sdk` / `import raven`?** Install `livqeno` and
> change `raven` to `livqeno` in your imports. The old `raven` package and
> the `Raven`, `AsyncRaven` and `RavenError` names still work as deprecated
> aliases (importing `raven` emits a `DeprecationWarning`). Error `code`
> strings such as `RAVEN_NOT_FOUND` are unchanged.

## Mint a token

Identity comes from *your* session — never from the request body, or any
caller can claim to be anyone.

```python
import os
from livqeno import Livqeno, CreateTokenParams

livqeno = Livqeno(
    api_key=os.environ["LIVQENO_API_KEY"],
    base_url=os.environ["LIVQENO_API_URL"],  # https://api.livqeno.com
)

grant = livqeno.tokens.create(CreateTokenParams(room="room-1", identity="user-42"))

# grant is a TypedDict, keyed exactly as the API returns it:
#   grant["token"]        short-lived, safe to hand to a browser
#   grant["endpoint"]     Livqeno's signaling WebSocket
#   grant["iceServers"]   never hand-build STUN/TURN config
#   grant["expiresAt"]
```

Hand `grant` to your frontend, which passes it to `@livqeno/rtc`. See
[the SDK overview](https://docs.livqeno.com/sdk).

## Async

Every resource has an async twin with the same shape.

```python
from livqeno import AsyncLivqeno, CreateTokenParams

async with AsyncLivqeno(
    api_key=os.environ["LIVQENO_API_KEY"],
    base_url=os.environ["LIVQENO_API_URL"],  # https://api.livqeno.com
) as livqeno:
    grant = await livqeno.tokens.create(CreateTokenParams(room="room-1", identity="user-42"))
```

## Resources

`tokens` · `rooms` · `projects` · `connections` · `errors` · `diagnostics`
· `metrics` · `chat` · `live_streams`

`rooms` also moderates a live call (`remove_participant`, `mute_participant`,
`update_participant_permissions`), changes a participant's metadata and
attributes (`update_participant`) and sends server data messages
(`send_data`). Verify webhook deliveries with
`livqeno.verify_webhook(raw_body, request.headers, secret)` — pass the
headers mapping (it reads `swalvo-signature`, falling back to the legacy
`raven-signature`) or a single header value.

## Errors

Every non-2xx response and every transport failure raises `LivqenoError`,
carrying the API's error code and HTTP status so you can branch on the
cause rather than parse a message. It is built only from the parsed error
body and response metadata, so it can never carry your API key.

```python
from livqeno import Livqeno, LivqenoError

try:
    livqeno.rooms.get("no-such-room")
except LivqenoError as err:
    print(err.code, err.status_code, err.request_id)
```

Codes are listed in
[the error reference](https://docs.livqeno.com/reference/errors).

## Documentation

- [Python server SDK reference](https://docs.livqeno.com/sdk/python)
- [Server SDK security model](https://docs.livqeno.com/authentication/security)
- [Runnable example](https://github.com/atulsinghhhh/livqeno-sdks/tree/main/examples/python-server)

## Development

From `sdks/python/`:

```bash
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"

ruff format --check .    # formatting
ruff check .             # lint
mypy src                 # strict type check
pytest                   # tests
python -m build          # sdist + wheel
```

CI runs all of the above against Python 3.10–3.13 on every pull request
(`.github/workflows/ci.yml`).

## License

MIT — see [LICENSE](https://github.com/atulsinghhhh/livqeno-sdks/blob/main/LICENSE).
