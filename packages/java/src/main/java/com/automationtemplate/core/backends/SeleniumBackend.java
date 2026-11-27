package com.automationtemplate.core.backends;

import com.automationtemplate.core.ConfigManager;
import io.github.bonigarcia.wdm.WebDriverManager;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

public class SeleniumBackend implements AutomationBackend {
    private WebDriver driver;
    private final ConfigManager config;

    public SeleniumBackend(ConfigManager config) {
        this.config = config;
    }

    @Override
    public void launch() {
        WebDriverManager.chromedriver().setup();
        ChromeOptions opts = new ChromeOptions();
        if (config.isHeadless()) opts.addArguments("--headless=new");
        driver = new ChromeDriver(opts);
    }

    @Override
    public void quit() {
        if (driver != null) driver.quit();
    }

    @Override
    public void navigate(String url) {
        driver.get(url);
    }

    @Override
    public String getTitle() {
        return driver.getTitle();
    }
}
