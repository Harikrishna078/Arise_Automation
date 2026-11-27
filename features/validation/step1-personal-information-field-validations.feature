@registration @step1 @field-validation @shared-browser
Feature: Step 1 personal information: field validations
  Each field on Step 1 is checked on its own, for the United States form.
  Messages and behaviour were confirmed on halo-dev2 on 2026-11-26.

  # All scenarios run in ONE browser that stays open. The email is verified once, by the first scenario,
  # because a verified email cannot be used again. Scenarios run in this order and carry on from the form
  # the previous one left, so the empty-form check comes first.

  Background:
    Given the shared browser is verified and on the personal information step

  @negative
  Scenario: Every mandatory field shows its message when left empty
    When they continue without filling any field
    Then each of these fields shows its message:
      | field         | message                                                 |
      | Date of birth | Required.                                               |
      | Address       | Required.                                               |
      | City          | Required.                                               |
      | State         | Required.                                               |
      | ZIP code      | Required.                                               |
      | Phone         | Phone number is required (10 digits for United States). |
      | SSN           | SSN is required.                                        |

  @negative
  Scenario: First name keeps letters only
    When they enter these values in "First name":
      | value    | shown | message |
      | Ven123@@ | Ven   |         |

  @negative
  Scenario: Date of birth must be a real date for an adult
    When they enter these dates of birth:
      | month    | day | year | message                                       |
      |          | 15  | 2001 | Choose a month, then enter the day and year.  |
      | February | 30  | 2000 | Enter a real date - check the day and month.  |
      | January  | 1   | 2030 | Date of birth cannot be in the future.        |
      | May      | 15  | 2020 | You must be at least 18 years old to register |

  @negative @positive
  Scenario: ZIP code accepts five digits or ZIP+4
    When they enter these values in "ZIP code":
      | value      | shown      | message                                                  |
      | 12         | 12         | Please enter a valid ZIP code (e.g. 62704 or 62704-1234) |
      | ABCDE      | ABCDE      | Please enter a valid ZIP code (e.g. 62704 or 62704-1234) |
      | 78701      | 78701      |                                                          |
      | 78701-1234 | 78701-1234 |                                                          |

  @negative @positive
  Scenario: Phone needs ten digits and ignores letters
    When they enter these values in "Phone":
      | value      | shown    | message                                   |
      | 123        |          | Phone must be 10 digits for United States |
      | 90149abcde | (901) 49 | Phone must be 10 digits for United States |
      | 9014934538 |          |                                           |

  @negative @positive
  Scenario: SSN is formatted and checked for length only
    When they enter these values in "SSN":
      | value     | shown       | message                                     |
      | 123       |             | Please enter a valid SSN (e.g. 123-45-6789) |
      | 000000000 | 000-00-0000 |                                             |
      | 123456789 | 123-45-6789 |                                             |
    # No SSN pattern is blocked: 000-00-0000 and 123-45-6789 are both accepted.

  @regression
  Scenario: Time zone options
    Then the "Time zone" drop-down offers:
      | option                        |
      | EST - Eastern (UTC-5)         |
      | CST - Central (UTC-6)         |
      | MST - Mountain (UTC-7)        |
      | MST - Arizona (UTC-7, no DST) |
      | PST - Pacific (UTC-8)         |
      | AKST - Alaska (UTC-9)         |
      | HST - Hawaii (UTC-10)         |

  @regression
  Scenario: State list has the 50 states and not the District of Columbia
    Then the "State" drop-down offers:
      | option  |
      | Alabama |
      | Texas   |
      | Wyoming |
    And the "State" drop-down does not offer "District of Columbia"

  @regression
  Scenario: SMS consent is on by default
    Then SMS consent is checked by default

  # ---- Not confirmed yet ----

  @pending @negative
  Scenario: Middle name keeps letters only
    When they enter these values in "Middle name":
      | value | shown | message |
      | R4m#  | Rm    |         |
    # Assumed to follow the first-name rule; to confirm on the live app.

  @pending @negative
  Scenario: Last name keeps letters only on Step 1
    When they enter these values in "Last name":
      | value   | shown | message |
      | K0pp#ju | Kppju |         |
    # Confirmed on the Verify your email screen; Step 1 not yet checked.
