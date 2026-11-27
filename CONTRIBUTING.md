# Contributing

## Branching

- `main` / `master` — stable template releases
- Feature branches: `feature/<short-description>`

## Adding a test scenario

1. Add Gherkin under `features/` (prefer `common-steps` — no new step defs if possible)
2. Add locators to `resources/locators/*.yaml`
3. Run smoke locally before PR

## Adding a language

See [`packages/_template/README.md`](../packages/_template/README.md) and [`docs/architecture.md`](architecture.md).

## PR checklist

- [ ] Smoke passes for affected language package(s)
- [ ] No hardcoded URLs, credentials, or timeouts
- [ ] Page objects use backend abstraction only
- [ ] Config changes documented in `docs/configuration.md`
