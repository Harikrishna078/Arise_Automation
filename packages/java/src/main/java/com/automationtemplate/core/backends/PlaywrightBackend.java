package com.automationtemplate.core.backends;

import com.automationtemplate.core.ConfigManager;
import com.microsoft.playwright.*;

public class PlaywrightBackend implements AutomationBackend {
    private Playwright playwright;
    private Browser browser;
    private Page page;
    private final ConfigManager config;

    public PlaywrightBackend(ConfigManager config) {
        this.config = config;
    }

    @Override
    public void launch() {
        playwright = Playwright.create();
        browser = playwright.chromium().launch(new BrowserType.LaunchOptions().setHeadless(config.isHeadless()));
        page = browser.newPage();
    }

    @Override
    public void quit() {
        if (browser != null) browser.close();
        if (playwright != null) playwright.close();
    }

    @Override
    public void navigate(String url) {
        page.navigate(url);
    }

    @Override
    public String getTitle() {
        return page.title();
    }
}
