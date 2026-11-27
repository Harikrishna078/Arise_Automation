@arise @registration
Feature: Arise HALO registration entry point
  The Register entry point opens the Registration Start modal, where an expert
  chooses how to complete their profile.

  Background:
    Given I open the Arise HALO home page
    When I click Register to start registration

  @smoke @regression @positive
  Scenario: Registration Start modal shows both option cards and the note
    Then the Registration Start modal should be displayed
    And the "Manual fill" option card should be displayed with its description
    And the "Fill from existing document" option card should be displayed with its description
    And the faster setup recommendation note should be displayed below the cards
    And the Continue an existing registration link should be displayed

  @regression @positive
  Scenario: Continue an existing registration navigates to email verification
    When I click the Continue an existing registration link
    Then the Verify your email screen should be displayed

  @regression @positive
  Scenario: Manual fill navigates to the next screen
    When I click the Manual fill option
    Then the Verify your email screen should be displayed
    And the registration wizard should show "STEP 1 OF 4"

  @regression @positive
  Scenario: Fill from existing document navigates to the next screen and back to the modal
    When I click the Fill from existing document option
    Then the Verify your email screen should be displayed
    When I go back from the Verify your email screen
    Then the Registration Start modal should be displayed
