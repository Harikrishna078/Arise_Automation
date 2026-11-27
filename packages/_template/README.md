# Scaffold for new languages (C#, Kotlin, Go)

1. Copy this folder to `packages/{language}/`
2. Implement the 9 core modules per [plugins/contracts/core-engine.json](../../plugins/contracts/core-engine.json)
3. Implement `IAutomationBackend` per [plugins/contracts/automation-backend.json](../../plugins/contracts/automation-backend.json)
4. Point the BDD runner at `../../features/`
5. Add getting-started doc in `docs/`
