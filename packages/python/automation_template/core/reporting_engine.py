from pathlib import Path
from time import time

from automation_template.utils.path_util import reports_dir

_results: list[dict] = []


def record_scenario(name: str, status: str, duration_ms: float) -> None:
    _results.append({"name": name, "status": status, "durationMs": duration_ms})


def write_html_report() -> str:
    reports_dir().mkdir(parents=True, exist_ok=True)
    path = reports_dir() / f"report_{int(time() * 1000)}.html"
    rows = "".join(
        f'<tr><td>{r["name"]}</td><td class="{r["status"]}">{r["status"]}</td><td>{r["durationMs"]:.0f}ms</td></tr>'
        for r in _results
    )
    html = f"""<!DOCTYPE html><html><head><title>Automation Report</title>
    <style>body{{font-family:sans-serif}} .passed{{color:green}} .failed{{color:red}}</style></head>
    <body><h1>Test Report</h1><table border="1"><tr><th>Scenario</th><th>Status</th><th>Duration</th></tr>{rows}</table></body></html>"""
    path.write_text(html, encoding="utf-8")
    return str(path)
