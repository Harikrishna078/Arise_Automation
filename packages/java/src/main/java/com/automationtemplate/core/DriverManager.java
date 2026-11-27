package com.automationtemplate.core;

import com.automationtemplate.core.backends.AutomationBackend;
import com.automationtemplate.core.backends.PlaywrightBackend;
import com.automationtemplate.core.backends.SeleniumBackend;

public class DriverManager {
    private AutomationBackend backend;
    private final ConfigManager config;

    public DriverManager(ConfigManager config) {
        this.config = config;
    }

    public AutomationBackend start() {
        if (backend == null) {
            backend = "selenium".equals(config.getBackend()) ? new SeleniumBackend(config) : new PlaywrightBackend(config);
            backend.launch();
        }
        return backend;
    }

    public void stop() {
        if (backend != null) {
            backend.quit();
            backend = null;
        }
    }
}
