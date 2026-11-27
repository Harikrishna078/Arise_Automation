# Configuration reference

## Resolution order (highest wins)

1. CLI flags (`--env`, `--backend`, `--tags`)
2. Environment variables (`AUTO_*`)
3. `config/environments/{env}.yaml`
4. `config/default.yaml`

## Environment variables

| Variable | Description | Example |
|----------|-------------|---------|
| `AUTO_ENV` | Active environment profile | `dev`, `staging`, `prod`, `ci` |
| `AUTO_BACKEND` | Automation tool | `playwright`, `selenium`, `cypress` |
| `AUTO_BROWSER` | Browser name | `chrome`, `firefox`, `edge` |
| `AUTO_HEADLESS` | Headless mode | `true`, `false` |
| `AUTO_ROLE` | Default test role | `admin`, `user` |
| `AUTO_TAGS` | Cucumber/Behave tag filter | `@smoke` |
| `AUTO_FORCE_LOGIN` | Skip session reuse | `true` |

Role credentials use keys from environment YAML, e.g. `AUTO_ROLE_ADMIN_EMAIL`.

## Files

| Path | Purpose |
|------|---------|
| `config/default.yaml` | Global defaults |
| `config/environments/*.yaml` | Per-env URLs and role key mappings |
| `config/plugins.yaml` | Enable/disable plugins |
| `.env` | Secrets (gitignored) |

Never commit real passwords. Use `.env.example` as a template.
