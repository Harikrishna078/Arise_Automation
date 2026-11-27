import os
from pathlib import Path
from typing import Any

import yaml

from automation_template.utils.path_util import config_dir


def _deep_merge(a: dict, b: dict) -> dict:
    out = dict(a)
    for k, v in b.items():
        if k in out and isinstance(out[k], dict) and isinstance(v, dict):
            out[k] = _deep_merge(out[k], v)
        else:
            out[k] = v
    return out


def get_run_parameters() -> dict[str, Any]:
    return {
        "env": os.getenv("AUTO_ENV", "dev"),
        "backend": os.getenv("AUTO_BACKEND", "playwright"),
        "role": os.getenv("AUTO_ROLE", "user"),
        "browser": os.getenv("AUTO_BROWSER", "chrome"),
        "headless": os.getenv("AUTO_HEADLESS", "false").lower() == "true",
    }


class ConfigManager:
    def __init__(self, params: dict[str, Any] | None = None):
        params = params or get_run_parameters()
        default_path = config_dir() / "default.yaml"
        with open(default_path, encoding="utf-8") as f:
            merged = yaml.safe_load(f) or {}
        env_path = config_dir() / "environments" / f"{params['env']}.yaml"
        if env_path.exists():
            with open(env_path, encoding="utf-8") as f:
                merged = _deep_merge(merged, yaml.safe_load(f) or {})
        automation = merged.setdefault("automation", {})
        automation["backend"] = os.getenv("AUTO_BACKEND", params.get("backend", automation.get("backend", "playwright")))
        automation["browser"] = os.getenv("AUTO_BROWSER", params.get("browser", automation.get("browser", "chrome")))
        if os.getenv("AUTO_HEADLESS") is not None:
            automation["headless"] = os.getenv("AUTO_HEADLESS", "false").lower() == "true"
        else:
            automation["headless"] = params.get("headless", automation.get("headless", False))
        self._merged = merged

    def get(self, key_path: str, fallback=None):
        cur = self._merged
        for part in key_path.split("."):
            if not isinstance(cur, dict) or part not in cur:
                return fallback
            cur = cur[part]
        return cur if cur is not None else fallback

    def get_base_url(self) -> str:
        return self.get("baseUrl", "https://example.com")

    def get_role_credentials(self, role: str) -> dict[str, str]:
        roles = self.get("roles", {})
        keys = roles.get(role.lower()) or roles.get(role)
        if not keys:
            raise ValueError(f'Role "{role}" not defined in environment config')
        return {
            "email": os.getenv(keys["emailKey"], ""),
            "password": os.getenv(keys["passwordKey"], ""),
        }
