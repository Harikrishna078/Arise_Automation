# Plugins

Register plugins in root `config/plugins.yaml`. Each language package loads enabled plugins via `PluginManager`.

## Standard plugins (v1 stubs)

| Plugin | Purpose |
|--------|---------|
| `AuthenticationPlugin` | OTP, SSO, role login |
| `ReportingPlugin` | Allure, Extent (HTML built-in) |
| `DatabasePlugin` | Test data setup/teardown |
| `CloudPlugin` | BrowserStack, Sauce Labs |
| `NotificationPlugin` | Slack, email on failure |
| `AIPlugin` | Locator suggestions, step generation |
| `PerformancePlugin` | Web vitals, HAR |
| `SecurityPlugin` | OWASP ZAP hooks |

## Advanced plugins (contract only in v1)

`SelfHealingPlugin`, `VisualTestingPlugin`, `AccessibilityPlugin`, `FlakyDetectionPlugin`, `TestSelectionPlugin`, `SmartRetryPlugin`, `AnalyticsPlugin`

## How to implement

1. Read contract in [`plugins/contracts/plugins.json`](../plugins/contracts/plugins.json)
2. Implement interface in your language package under `plugins/stubs/` or `plugins/custom/`
3. Enable in `config/plugins.yaml`:

```yaml
plugins:
  notification:
    enabled: true
    class: SlackNotificationPlugin
    options:
      webhookKey: SLACK_WEBHOOK_URL
```

4. Register in `PluginManager` during `onInit`

Contracts are language-neutral — same lifecycle hooks in TypeScript, Python, Java, Ruby, and JavaScript.
