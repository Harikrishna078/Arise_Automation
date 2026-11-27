@e2e @registration
Feature: Expert registration end-to-end journeys
  As a new expert
  I want to register, sign the MSA, set up my portal account and reach the assessment
  So that I can start working on projects

  @smoke @positive @healthcare @license
  Scenario: E2E-01 US Clinical RN registers, signs the MSA and reaches the assessment
    Given a new US applicant for "Healthcare" / "Clinical RN" with 5 years of experience
    When they verify their email
    And they complete personal information
    And they complete expertise with license number "RN1234567", license state "Texas" and the "RN License*" certification
    And they acknowledge GDPR and HIPAA on the final steps
    And they tick all 3 agreements, submit and confirm
    Then they are redirected to the MSA signing page
    When they accept the eSign disclosure and sign the MSA
    And they set up their portal account with email code, password and authenticator
    Then they see "Registration Complete" with "Assessment required"
    And "Start Assessment" is available with two chances

  @regression @negative @positive
  Scenario: E2E-02 Clinical RN below level L3 is blocked, then continues with 5 years
    Given a new US applicant has verified their email and completed personal information
    And they are on expertise with industry "Healthcare" and role "Clinical RN"
    When they enter 4 years of experience and fill the other required fields
    And they continue
    Then they are told "This role requires seniority level L3 or higher - enter at least 5 years of experience to continue."
    When they enter 5 years of experience
    And they continue
    Then they move to the final steps
    And the review page later shows level "L3" and experience "5 years"

  @regression @negative @assessment
  Scenario: E2E-03 Applicant fails the first assessment and rejects the re-assessment
    Given a registered US Clinical RN at level "L3" has signed the MSA and set up their account
    When they start the assessment, agree to the rules and answer every question wrongly
    Then they see "Assessment failed" with score "0%" and "Pass: 60%"
    And they are asked to continue with the "L2" assessment
    When they choose "Reject"
    Then they see "You declined the retest that was offered. We've emailed you the details."
    And the portal shows "Account on hold" with the date access is restored, 7 days later

  @regression @msa
  Scenario: E2E-04 Applicant declines the MSA, then sets up the account from Sign in and sees Review & sign
    Given a new US applicant has submitted their registration and reached the MSA signing page
    When they decline to sign the MSA with the reason "Automated test: declining to sign"
    And they go to the landing page
    And they click Sign in
    And they choose "Registered but haven't set a password? Set up your account" on Portal access
    And they enter their email and the code sent to it
    And they create a password and set up the authenticator
    Then they see "Sign your service agreement" and a "Review & sign" button

  @regression @negative
  Scenario: E2E-05 An already registered email shows the error, then sets up its account from Sign in
    Given the test email is already registered and its portal account is not set up
    When they try to register with that email
    Then they are told "This email is already registered"
    When they close the registration popups
    And they click Sign in
    And they choose "Registered but haven't set a password? Set up your account" on Portal access
    And they enter their email and the code sent to it
    Then the "Create your password" screen is shown
    When they create a password and set up the authenticator
    Then they are signed in to the Expert Portal
