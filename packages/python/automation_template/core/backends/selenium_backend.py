from selenium import webdriver
from selenium.webdriver.chrome.options import Options as ChromeOptions
from selenium.webdriver.chrome.service import Service as ChromeService
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait
from webdriver_manager.chrome import ChromeDriverManager

from automation_template.core.backends.iautomation_backend import IAutomationBackend
from automation_template.core.config_manager import ConfigManager


class SeleniumBackend(IAutomationBackend):
    def __init__(self, config: ConfigManager):
        self.config = config
        self._driver = None

    def launch(self) -> None:
        headless = self.config.get("automation.headless", False)
        opts = ChromeOptions()
        if headless:
            opts.add_argument("--headless=new")
        self._driver = webdriver.Chrome(service=ChromeService(ChromeDriverManager().install()), options=opts)
        self._driver.implicitly_wait(self.config.get("timeouts.default", 30000) / 1000)

    def _driver_obj(self):
        if not self._driver:
            raise RuntimeError("Selenium backend not launched")
        return self._driver

    def quit(self) -> None:
        if self._driver:
            self._driver.quit()
            self._driver = None

    def navigate(self, url: str) -> None:
        self._driver_obj().get(url)

    def click(self, locator: str) -> None:
        self._driver_obj().find_element(By.CSS_SELECTOR, locator).click()

    def type(self, locator: str, text: str) -> None:
        el = self._driver_obj().find_element(By.CSS_SELECTOR, locator)
        el.clear()
        el.send_keys(text)

    def wait_for(self, locator: str, timeout_ms: int = 30000) -> None:
        WebDriverWait(self._driver_obj(), timeout_ms / 1000).until(
            EC.visibility_of_element_located((By.CSS_SELECTOR, locator))
        )

    def screenshot(self, file_path: str) -> None:
        self._driver_obj().save_screenshot(file_path)

    def get_current_url(self) -> str:
        return self._driver_obj().current_url

    def get_title(self) -> str:
        return self._driver_obj().title

    def get_text(self, locator: str) -> str:
        return self._driver_obj().find_element(By.CSS_SELECTOR, locator).text

    def is_visible(self, locator: str) -> bool:
        try:
            return self._driver_obj().find_element(By.CSS_SELECTOR, locator).is_displayed()
        except Exception:
            return False
