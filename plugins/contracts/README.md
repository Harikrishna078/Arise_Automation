# Plugin contracts

Language-neutral definitions live in this folder. Each language package implements matching interfaces under `plugins/stubs/{language}/`.

| File | Purpose |
|------|---------|
| [core-engine.json](core-engine.json) | 9 core modules + lifecycle events |
| [automation-backend.json](automation-backend.json) | `IAutomationBackend` + compatibility matrix |
| [plugins.json](plugins.json) | Standard and advanced plugin stubs |

Register plugins in root `config/plugins.yaml`.
