"""Deprecated compatibility shim: the SDK's import package is now ``livqeno``.

``import raven`` / ``from raven import Raven`` / ``import raven.resources.rooms``
keep working and resolve to the very same objects in ``livqeno`` (so
``isinstance`` and ``except RavenError`` behave identically), but emit a
``DeprecationWarning``. Change ``raven`` to ``livqeno`` in your imports.
"""

from __future__ import annotations

import importlib
import importlib.abc
import importlib.machinery
import importlib.util
import sys
import warnings
from collections.abc import Sequence
from types import ModuleType

import livqeno as _livqeno
from livqeno import *  # noqa: F403
from livqeno import AsyncRaven, Raven, RavenError  # deprecated aliases

warnings.warn(
    "The 'raven' package has been renamed to 'livqeno'; import from 'livqeno' instead. "
    "The 'raven' alias will be removed in a future major release.",
    DeprecationWarning,
    stacklevel=2,
)

__all__ = [*_livqeno.__all__, "AsyncRaven", "Raven", "RavenError"]
__version__ = _livqeno.SDK_VERSION


class _LivqenoAliasLoader(importlib.abc.Loader):
    def __init__(self, target: str) -> None:
        self._target = target

    def create_module(self, spec: importlib.machinery.ModuleSpec) -> ModuleType:
        return importlib.import_module(self._target)

    def exec_module(self, module: ModuleType) -> None:
        return None


class _LivqenoAliasFinder(importlib.abc.MetaPathFinder):
    """Maps ``raven.<sub>`` to the already-importable ``livqeno.<sub>`` module."""

    def find_spec(
        self,
        fullname: str,
        path: Sequence[str] | None,
        target: ModuleType | None = None,
    ) -> importlib.machinery.ModuleSpec | None:
        if not fullname.startswith(__name__ + "."):
            return None
        target_name = "livqeno" + fullname[len(__name__) :]
        if importlib.util.find_spec(target_name) is None:
            return None
        return importlib.util.spec_from_loader(fullname, _LivqenoAliasLoader(target_name))


if not any(isinstance(finder, _LivqenoAliasFinder) for finder in sys.meta_path):
    sys.meta_path.insert(0, _LivqenoAliasFinder())
