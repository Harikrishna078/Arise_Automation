import logging
from datetime import datetime
from pathlib import Path

from automation_template.utils.path_util import logs_dir

LOGGER_NAME = "AutomationTemplate"


class LoggingEngine:
    def __init__(self):
        logs_dir().mkdir(parents=True, exist_ok=True)
        stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        self.log_file = logs_dir() / f"test_execution_{stamp}.log"
        self._logger = logging.getLogger(LOGGER_NAME)
        self._logger.setLevel(logging.DEBUG)
        if not self._logger.handlers:
            fmt = logging.Formatter("%(asctime)s,000 - %(name)s - %(levelname)s - %(message)s", datefmt="%Y-%m-%d %H:%M:%S")
            fh = logging.FileHandler(self.log_file, encoding="utf-8")
            fh.setFormatter(fmt)
            ch = logging.StreamHandler()
            ch.setFormatter(fmt)
            ch.setLevel(logging.INFO)
            self._logger.addHandler(fh)
            self._logger.addHandler(ch)

    def info(self, msg: str) -> None:
        self._logger.info(msg)

    def warning(self, msg: str) -> None:
        self._logger.warning(msg)

    def error(self, msg: str) -> None:
        self._logger.error(msg)


logger = LoggingEngine()
