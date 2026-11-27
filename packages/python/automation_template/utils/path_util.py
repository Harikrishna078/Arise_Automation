from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]

def repo_root() -> Path:
    return ROOT

def config_dir() -> Path:
    return ROOT / "config"

def locators_dir() -> Path:
    return ROOT / "resources" / "locators"

def logs_dir() -> Path:
    return ROOT / "logs"

def reports_dir() -> Path:
    return ROOT / "reports"

def screenshots_dir() -> Path:
    return ROOT / "screenshots"

def session_dir() -> Path:
    return ROOT / "session_data"
