# Architecture

## Layers

```
config/ + features/ + testdata/     ← shared (all languages)
        ↓
packages/{language}/core/             ← 9-module engine
        ↓
packages/{language}/core/backends/    ← playwright | selenium | cypress
        ↓
pages/ + step-definitions/            ← your app (mostly common-steps)
        ↓
logs/ + reports/ + screenshots/       ← artifacts (repo root)
```

## Core engine modules

| Module | Responsibility |
|--------|----------------|
| ConfigManager | Load YAML from `config/`, resolve `AUTO_*` env overrides |
| DriverManager | Pick backend from `automation.backend`, expose `IAutomationBackend` |
| ExecutionEngine | Suite lifecycle orchestration |
| LoggingEngine | File + console; fixed log line format |
| ReportingEngine | HTML report + failure screenshots |
| PluginManager | Load plugins from `config/plugins.yaml` |
| EventBus | Pub/sub for suite/scenario/step events |
| ErrorHandler | Normalize errors; attach context |
| RetryManager | Config-driven retries with backoff |

## Page object rule

`BasePage` uses `IAutomationBackend` only — never import Playwright, Selenium, or Cypress in `pages/`.

## Locator maps

UI locators live in `resources/locators/*.yaml`. Page classes reference keys, not raw selectors in code.

## Productivity

- **common-steps** — reusable Gherkin steps (80% of flows need no new step defs)
- **PageFactory** — `When I open "Dashboard"` maps to page classes
- **features/templates/** — copy-paste scenario patterns

See [automation-backends.md](automation-backends.md) for switching tools via config.
