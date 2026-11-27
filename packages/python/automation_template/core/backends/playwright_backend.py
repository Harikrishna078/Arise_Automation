import os
from pathlib import Path

from playwright.sync_api import sync_playwright

from automation_template.core.backends.iautomation_backend import IAutomationBackend
from automation_template.core.config_manager import ConfigManager
from automation_template.utils.path_util import session_dir


class PlaywrightBackend(IAutomationBackend):
    def __init__(self, config: ConfigManager, role: str):
        self.config = config
        self._pw = None
        self._browser = None
        self._context = None
        self._page = None
        browser = config.get("automation.browser", "chrome")
        self._session_path = session_dir() / f"storage_{browser}_{role.lower()}.json"

    def launch(self) -> None:
        self._pw = sync_playwright().start()
        browser_name = self.config.get("automation.browser", "chrome")
        headless = self.config.get("automation.headless", False)
        launcher = {"firefox": self._pw.firefox, "webkit": self._pw.webkit}.get(browser_name, self._pw.chromium)
        self._browser = launcher.launch(headless=headless)
        opts = {}
        if os.getenv("AUTO_FORCE_LOGIN") != "true" and self._session_path.exists():
            opts["storage_state"] = str(self._session_path)
        self._context = self._browser.new_context(**opts)
        self._page = self._context.new_page()

    def _page_obj(self):
        if not self._page:
            raise RuntimeError("Playwright backend not launched")
        return self._page

    def quit(self) -> None:
        if self._context and self._session_path:
            session_dir().mkdir(parents=True, exist_ok=True)
            self._context.storage_state(path=str(self._session_path))
        if self._context:
            self._context.close()
        if self._browser:
            self._browser.close()
        if self._pw:
            self._pw.stop()

    def navigate(self, url: str) -> None:
        self._page_obj().goto(url, timeout=self.config.get("timeouts.navigation", 60000))

    def click(self, locator: str) -> None:
        self._page_obj().click(locator)

    def type(self, locator: str, text: str) -> None:
        self._page_obj().fill(locator, text)

    def wait_for(self, locator: str, timeout_ms: int = 30000) -> None:
        self._page_obj().locator(locator).wait_for(state="visible", timeout=timeout_ms)

    def screenshot(self, file_path: str) -> None:
        Path(file_path).parent.mkdir(parents=True, exist_ok=True)
        self._page_obj().screenshot(path=file_path)

    def get_current_url(self) -> str:
        return self._page_obj().url

    def get_title(self) -> str:
        return self._page_obj().title()

    def get_text(self, locator: str) -> str:
        return self._page_obj().locator(locator).text_content() or ""

    def is_visible(self, locator: str) -> bool:
        return self._page_obj().locator(locator).is_visible()
