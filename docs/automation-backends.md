# Automation backends

Switch browser tools without changing page objects or scenarios.

## Configuration

```yaml
# config/default.yaml
automation:
  backend: playwright   # playwright | selenium | cypress
  browser: chrome
  headless: false
```

Environment override:

```bash
AUTO_BACKEND=selenium
AUTO_BROWSER=firefox
AUTO_HEADLESS=true
```

## Compatibility (v1)

| Backend | TypeScript | JavaScript | Python | Java | Ruby |
|---------|:----------:|:----------:|:------:|:----:|:----:|
| Playwright | ✓ | ✓ | ✓ | ✓ | ✓ |
| Selenium | ✓ | ✓ | ✓ | ✓ | ✓ |
| Cypress | ✓ | ✓ | — | — | — |
| Puppeteer | stub | stub | — | — | — |
| WebdriverIO | stub | stub | — | — | — |

## How switching works

1. `DriverManager` reads `automation.backend`
2. `AutomationBackendFactory` returns `PlaywrightBackend`, `SeleniumBackend`, etc.
3. `BasePage` calls `backend.click(locator)` — backend-agnostic

## When to use which

| Backend | Best for |
|---------|----------|
| **Playwright** | Default; auto-wait, traces, multi-tab, session storage |
| **Selenium** | Existing grid, legacy suites, broad enterprise support |
| **Cypress** | JS/TS teams wanting Cypress runner and studio |

## Session reuse

Playwright: `storageState` in `session_data/`  
Selenium: cookie persistence  
Force re-login: `AUTO_FORCE_LOGIN=true`
