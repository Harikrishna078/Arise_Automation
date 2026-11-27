package com.automationtemplate.core.backends;

public interface AutomationBackend {
    void launch();
    void quit();
    void navigate(String url);
    String getTitle();
}
