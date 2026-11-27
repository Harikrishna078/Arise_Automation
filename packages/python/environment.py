from behave import fixture, use_fixture

from automation_template.core.config_manager import ConfigManager, get_run_parameters
from automation_template.core.driver_manager import DriverManager
from automation_template.core.logging_engine import logger
from automation_template.core.reporting_engine import write_html_report
import automation_template.steps.common_steps  # noqa: F401 — register Gherkin steps


@fixture
def automation_context(context, scenario):
    params = get_run_parameters()
    context.config_manager = ConfigManager(params)
    context.role = params["role"]
    context.driver_manager = DriverManager(context.config_manager, context.role)
    context.backend = context.driver_manager.start()
    yield context
    context.driver_manager.stop()


def before_all(context):
    logger.info("=== Suite started ===")


def after_all(context):
    report = write_html_report()
    logger.info(f"HTML report: {report}")
    logger.info("=== Suite finished ===")


def before_scenario(context, scenario):
    use_fixture(automation_context, context, scenario)


def after_scenario(context, scenario):
    from automation_template.core.reporting_engine import record_scenario

    status = "failed" if scenario.status.name == "failed" else "passed"
    record_scenario(scenario.name, status, 0)
