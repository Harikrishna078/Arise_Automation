# How to use this template in real projects

## 1. Clone and configure

```powershell
git clone <repo-url> MyProject_Automation
cd MyProject_Automation
copy .env.example .env
```

Edit `config/environments/dev.yaml` with your app URL. Put secrets in `.env`.

## 2. Pick one language package

```powershell
cd packages/typescript   # or python, java, ruby, javascript
```

## 3. Run smoke to verify setup

```powershell
$env:AUTO_ENV="dev"
npm run test:smoke
```

## 4. Add your automation (minimal work)

### Locators only (UI change friendly)

Edit `resources/locators/your-module.yaml` — no page code changes.

### Scenarios (mostly common steps)

```gherkin
Given I open the application
When I login as "admin"
When I click "Save"
Then I should see "Success"
```

Copy templates from `features/templates/`.

### New page (only when needed)

Add `src/pages/your-page.ts` extending `BasePage`.

### New step definition (only for unique flows)

Add to `src/step-definitions/domain-steps.ts` — keep 80% in `common-steps`.

## 5. Switch automation tool

```powershell
$env:AUTO_BACKEND="selenium"
npm run test:smoke
```

No page object changes required.

## 6. Team workflow

- One template repo (maintained centrally)
- Each product clones and customizes `features/`, `locators/`, `pages/`
- Same structure across all company projects
