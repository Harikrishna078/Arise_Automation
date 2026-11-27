# TypeScript package

Reference implementation for the automation template.

## Setup

```bash
cd packages/typescript
npm install
npx playwright install chromium
copy ../../.env.example ../../.env
```

## Run smoke

```powershell
$env:AUTO_ENV="dev"
$env:AUTO_BACKEND="playwright"
npm run test:smoke
```

Switch backend:

```powershell
$env:AUTO_BACKEND="selenium"
npm run test:smoke
```

## Structure

- `src/core/` — 9-module engine + backends
- `src/step-definitions/common-steps.ts` — reusable Gherkin steps
- `src/pages/` — page objects (use `IAutomationBackend` only)
- `../../resources/locators/` — YAML locator maps
