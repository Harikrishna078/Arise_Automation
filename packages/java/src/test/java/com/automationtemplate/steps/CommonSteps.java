package com.automationtemplate.steps;

import com.automationtemplate.core.ConfigManager;
import com.automationtemplate.core.DriverManager;
import com.automationtemplate.core.backends.AutomationBackend;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;

import static org.junit.jupiter.api.Assertions.assertTrue;

public class CommonSteps {
    private ConfigManager config;
    private DriverManager driverManager;
    private AutomationBackend backend;

    @Before
    public void setUp() {
        String env = System.getenv().getOrDefault("AUTO_ENV", "dev");
        config = new ConfigManager(env);
        driverManager = new DriverManager(config);
        backend = driverManager.start();
    }

    @After
    public void tearDown() {
        driverManager.stop();
    }

    @Given("I open the application")
    public void openApplication() {
        backend.navigate(config.getBaseUrl());
    }

    @Then("I should see page title containing {string}")
    public void titleContains(String text) {
        assertTrue(backend.getTitle().contains(text), "Title: " + backend.getTitle());
    }
}
