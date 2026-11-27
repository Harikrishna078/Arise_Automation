"""Behave entry point for shared features — loads Python hooks from packages/python."""
import importlib.util
import sys
from pathlib import Path

_PKG = Path(__file__).resolve().parents[2] / "packages" / "python"
if str(_PKG) not in sys.path:
    sys.path.insert(0, str(_PKG))

_spec = importlib.util.spec_from_file_location("py_behave_hooks", _PKG / "environment.py")
_mod = importlib.util.module_from_spec(_spec)
assert _spec.loader is not None
_spec.loader.exec_module(_mod)

for _name in dir(_mod):
    if not _name.startswith("_"):
        globals()[_name] = getattr(_mod, _name)
