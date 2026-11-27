import yaml

from automation_template.utils.path_util import locators_dir

_cache: dict[str, dict] = {}


def resolve_locator(map_name: str, key: str) -> str:
    if map_name not in _cache:
        path = locators_dir() / f"{map_name}.yaml"
        with open(path, encoding="utf-8") as f:
            _cache[map_name] = yaml.safe_load(f) or {}
    locator = _cache[map_name].get(key)
    if not locator:
        raise KeyError(f'Locator "{key}" not found in {map_name}.yaml')
    return locator
