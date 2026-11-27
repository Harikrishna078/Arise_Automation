@smoke
Feature: Smoke verification
  Verify the template framework runs against Arise.

  Scenario: Application opens successfully
    Given I open the application
    Then I should see page title containing "Arise"
