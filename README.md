# Automation Template

Universal polyglot test automation template — **Java, Python, Ruby, JavaScript, TypeScript** with swappable backends (**Playwright, Selenium, Cypress**).

## Quick start (TypeScript)

```powershell
cd packages/typescript
npm install
npx playwright install chromium
$env:AUTO_ENV="dev"
$env:AUTO_BACKEND="playwright"
npm run test:smoke
```

## Repository layout

| Path | Purpose |
|------|---------|
| `config/` | Shared YAML config (nothing hardcoded) |
| `features/` | Shared Gherkin scenarios |
| `resources/locators/` | YAML locator maps |
| `packages/` | Language-specific engines |
| `plugins/contracts/` | Plugin + backend contracts |
| `docs/` | Architecture and guides |

## Implementation complete

All 6 layers are implemented. Push to GitHub to trigger CI automatically.

## CI

GitHub Actions runs `@smoke` on all 5 language packages on every push/PR to `main`, `master`, or `develop`.

See [docs/ci-cd.md](docs/ci-cd.md) for secrets, manual backend selection, and Jenkins/Azure DevOps examples.

## Docs

- [How to use in real projects](HOW_TO_USE.md)
- [Architecture](docs/architecture.md)
- [Configuration](docs/configuration.md)
- [Automation backends](docs/automation-backends.md)
- [CI/CD](docs/ci-cd.md)
- [Plugins](docs/plugins.md)
- Getting started: [TypeScript](docs/getting-started-ts.md) | [JavaScript](docs/getting-started-js.md) | [Python](docs/getting-started-py.md) | [Java](docs/getting-started-java.md) | [Ruby](docs/getting-started-ruby.md)
