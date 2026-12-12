from __future__ import annotations

import pytest

from livqeno import AsyncLivqeno, Livqeno, LivqenoError


def test_livqeno_requires_api_key() -> None:
    with pytest.raises(TypeError):
        Livqeno()  # type: ignore[call-arg]


def test_livqeno_rejects_empty_api_key() -> None:
    with pytest.raises(LivqenoError):
        Livqeno(api_key="")


def test_livqeno_exposes_all_documented_resources() -> None:
    livqeno = Livqeno(api_key="k")

    assert livqeno.projects is not None
    assert livqeno.tokens is not None
    assert livqeno.rooms is not None
    assert livqeno.rooms.participants is not None
    assert livqeno.connections is not None
    assert livqeno.errors is not None
    assert livqeno.metrics is not None
    assert livqeno.diagnostics is not None
    assert livqeno.chat is not None
    assert livqeno.live_streams is not None
    livqeno.close()


def test_livqeno_context_manager_closes_the_client() -> None:
    with Livqeno(api_key="k") as livqeno:
        assert livqeno is not None


def test_livqeno_never_reads_env_var_implicitly(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("LIVQENO_API_KEY", "should-never-be-read-implicitly")
    with pytest.raises(TypeError):
        Livqeno()  # type: ignore[call-arg]


def test_async_livqeno_exposes_all_documented_resources() -> None:
    livqeno = AsyncLivqeno(api_key="k")

    assert livqeno.projects is not None
    assert livqeno.tokens is not None
    assert livqeno.rooms is not None
    assert livqeno.connections is not None
    assert livqeno.errors is not None
    assert livqeno.metrics is not None
    assert livqeno.diagnostics is not None
    assert livqeno.chat is not None
    assert livqeno.live_streams is not None


@pytest.mark.asyncio
async def test_async_livqeno_context_manager() -> None:
    async with AsyncLivqeno(api_key="k") as livqeno:
        assert livqeno is not None


def test_secret_never_appears_in_client_repr_or_vars() -> None:
    livqeno = Livqeno(api_key="rvk_super-secret-value.dontleakme")

    assert "dontleakme" not in repr(livqeno._http)
    # __dict__ on Livqeno itself never holds the raw key (it lives inside the
    # http client's own name-mangled attribute, one level down).
    assert "dontleakme" not in repr(vars(livqeno))
    livqeno.close()
