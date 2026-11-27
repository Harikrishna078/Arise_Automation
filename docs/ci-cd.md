# CI/CD guide

## GitHub Actions (built-in)

Workflow: [`.github/workflows/smoke-tests.yml`](../.github/workflows/smoke-tests.yml)

### Triggers

| Event | When |
|-------|------|
| `push` | `main`, `master`, `develop` |
| `pull_request` | Same branches |
| `workflow_dispatch` | Manual run; choose `playwright` or `selenium` backend |

### Matrix jobs

| Job | Working directory | Command |
|-----|-----------------|---------|
| `smoke-typescript` | `packages/typescript` | `npm run test:smoke` |
| `smoke-javascript` | `packages/javascript` | `npm run test:smoke` |
| `smoke-python` | `packages/python` | `behave --tags=@smoke` |
| `smoke-java` | `packages/java` | `mvn test` |
| `smoke-ruby` | `packages/ruby` | `bundle exec cucumber --tags @smoke` |

### Environment variables (set in workflow)

| Variable | CI value |
|----------|----------|
| `AUTO_ENV` | `ci` |
| `AUTO_HEADLESS` | `true` |
| `AUTO_BACKEND` | `playwright` (or `selenium` via manual dispatch) |

### Secrets (optional — for real app URLs)

Add repository secrets when pointing tests at your application:

| Secret | Maps to |
|--------|---------|
| `AUTO_ROLE_ADMIN_EMAIL` | Admin login email |
| `AUTO_ROLE_ADMIN_PASSWORD` | Admin password |
| `AUTO_ROLE_USER_EMAIL` | User email |
| `AUTO_ROLE_USER_PASSWORD` | User password |

Reference these keys in `config/environments/*.yaml` under `roles.*.emailKey` / `passwordKey`.

### Artifacts

On every run (pass or fail), logs, reports, and screenshots upload as job artifacts (7-day retention).

### Local CI parity

```powershell
$env:AUTO_ENV="ci"
$env:AUTO_HEADLESS="true"
$env:AUTO_BACKEND="playwright"
cd packages/typescript
npm run test:smoke
```

## Other CI systems

Run the same install + smoke command from the language package README. Mount or copy root `config/` and `features/` alongside the package.

### Jenkins (example stage)

```groovy
stage('Smoke TS') {
  environment {
    AUTO_ENV = 'ci'
    AUTO_HEADLESS = 'true'
  }
  steps {
    dir('packages/typescript') {
      sh 'npm ci && npx playwright install chromium && npm run test:smoke'
    }
  }
}
```

### Azure DevOps (example)

```yaml
- script: |
    cd packages/python
    pip install -e .
    playwright install chromium
    behave --tags=@smoke
  env:
    AUTO_ENV: ci
    AUTO_HEADLESS: true
```

## Backend switching in CI

Default pipeline uses **Playwright** (fastest, most reliable in CI).

To verify **Selenium** on demand:

1. GitHub → Actions → Smoke Tests → Run workflow
2. Select backend: `selenium`

Or set `AUTO_BACKEND=selenium` in your pipeline environment.
