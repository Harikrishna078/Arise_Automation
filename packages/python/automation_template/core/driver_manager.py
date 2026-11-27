import os

from automation_template.core.backends.playwright_backend import PlaywrightBackend
from automation_template.core.backends.selenium_backend import SeleniumBackend
from automation_template.core.config_manager import ConfigManager
from automation_template.core.logging_engine import logger


class AutomationBackendFactory:
    @staticmethod
    def create(config: ConfigManager, role: str):
        backend = os.getenv("AUTO_BACKEND", config.get("automation.backend", "playwright"))
        logger.info(f"Creating automation backend: {backend}")
        if backend == "selenium":
            return SeleniumBackend(config)
        return PlaywrightBackend(config, role)


class DriverManager:
    def __init__(self, config: ConfigManager, role: str):
        self.config = config
        self.role = role
        self._backend = None

    def start(self):
        if not self._backend:
            self._backend = AutomationBackendFactory.create(self.config, self.role)
            self._backend.launch()
        return self._backend

    def stop(self) -> None:
        if self._backend:
            self._backend.quit()
            self._backend = None
