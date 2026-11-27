# Copy this file to features/ and rename for your app.
@template @login
Feature: Login template
  Reusable login scenarios — uses common-steps only (no new step definitions).

  Scenario: Valid login
    Given I open the application
    When I login as "admin"
    Then I should see "Dashboard"

  Scenario Outline: Login with multiple roles
    Given I open the application
    When I login as "<role>"
    Then I should see "<expected_text>"

    Examples:
      | role  | expected_text |
      | admin | Dashboard     |
      | user  | Welcome       |
