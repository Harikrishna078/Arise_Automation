@registration @step2 @field-validation @shared-browser
Feature: Step 2 expertise and background: field validations
  Each field on Step 2 is checked on its own, using the Healthcare / Clinical RN role where a role is needed.
  Messages and behaviour were confirmed on halo-dev2 on 2026-11-26.

  # All scenarios run in ONE browser that stays open. The email is verified once (by the first scenario of the
  # run, in whichever file it is), because a verified email cannot be used again. Scenarios run in this order and
  # carry on from the form the previous one left: nothing is selected until "Healthcare roles", and the date of
  # birth is set where a scenario depends on it.

  Background:
    Given the shared browser is on the expertise step

  @negative
  Scenario: Mandatory fields show their messages when nothing is filled
    When they continue
    Then they are told "Select an industry"
    And they are told "Select a role"
    And they are told "Add at least one education entry"
    And they are told "Upload your profile document to continue"

  @regression
  Scenario: The role list waits for an industry
    Then the role list shows "Select an industry first"

  @regression
  Scenario: Industry options
    Then the "Industry" drop-down offers:
      | option                             |
      | Aerospace & Defense                |
      | Renewable Energy                   |
      | Biotechnology                      |
      | Chemicals                          |
      | Construction                       |
      | Consulting & Professional Services |
      | Education                          |
      | Financial Services                 |
      | Healthcare                         |
      | Legal Services                     |
      | Manufacturing                      |
      | Software & Technology              |

  @regression
  Scenario: Healthcare roles
    When they choose industry "Healthcare"
    Then the "Role" drop-down offers:
      | option             |
      | Cardiology         |
      | Clinical RN        |
      | Medical Coder      |
      | Medical Imaging AI |
      | Neuroradiologist   |
      | Physician (MD/DO)  |
      | Radiologist (MD)   |
      | Rad Tech (RT)      |

  @regression
  Scenario: Seniority level follows years of experience
    When the date of birth is changed to "15 May 1975"
    And they are on expertise with industry "Healthcare" and role "Clinical RN"
    And they enter these years of experience and see the level:
      | years | level |
      | 0     | L1    |
      | 2     | L1    |
      | 3     | L2    |
      | 4     | L2    |
      | 5     | L3    |
      | 7     | L3    |
      | 8     | L4    |
      | 12    | L4    |
      | 13    | L5    |
      | 20    | L5    |
      | 21    | L6    |

  @negative
  Scenario: Years of experience cleans its entry
    Then the years of experience field cleans these entries:
      | typed | shown |
      | abc   | 0     |
      | -2    | 2     |
      | 100   | 10    |

  @negative
  Scenario: Experience cannot exceed the working years since age 18
    When the date of birth is changed to "15 May 2001"
    And they are on expertise with industry "Healthcare" and role "Clinical RN"
    And they enter 30 years of experience
    And they continue
    Then the message says "Experience can't exceed"
    And the message says "based on your date of birth (working life starts at 18)."

  @regression
  Scenario: Degree type options
    When they add an education entry
    Then the "Degree type" drop-down offers:
      | option                          |
      | High school or equivalent (GED) |
      | Associate                       |
      | Bachelor's                      |
      | Master's                        |
      | Doctorate / PhD                 |
      | Professional (JD / MD / etc.)   |
      | Other                           |

  @positive
  Scenario: A PDF profile document is accepted
    When they upload the sample profile document
    Then the profile document shows the file name "sample-profile.pdf"

  @negative
  Scenario: Clinical RN needs a license number and a license state
    When they continue
    Then they are told "License number is required for this specialty."
    And they are told "Jurisdiction is required."

  @negative @positive
  Scenario: Clinical RN license number format
    When they enter these values in "License number":
      | value      | shown      | message                     |
      | rn 1234567 | RN 1234567 | RN followed by 6–10 digits. |
      | RN1234567  | RN1234567  |                             |
    # Lowercase letters become capitals; a space is kept and rejected.

  @regression
  Scenario: Clinical RN certifications and the required message
    Then the certifications offered are:
      | certification        |
      | RN License*          |
      | BSN*                 |
      | Board Certification* |
      | CPC                  |
      | CCS                  |
      | RHIT                 |
      | HIPAA Cert           |
      | MD / DO              |
    When they continue
    Then they are told "Select at least one of the required certifications for this specialty."

  @regression
  Scenario: The hourly rate range follows the level
    When they enter 0 years of experience
    Then the hourly rate range reads "Allowed range for this category: $30–$80 / hr"
    When they enter 5 years of experience
    Then the hourly rate range reads "Allowed range for this category: $50–$185 / hr"

  # ---- Not confirmed yet ----

  @pending @negative
  Scenario: License number length limits
    When they enter these values in "License number":
      | value         | shown | message                     |
      | RN12345       |       | RN followed by 6–10 digits. |
      | RN12345678    |       |                             |
      | RN12345678901 |       | RN followed by 6–10 digits. |
    # 6 to 10 digits is the stated rule; the boundaries are not yet checked on the live app.

  @pending @negative
  Scenario: A blank education entry shows a message for each field
    When they add an education entry
    And they continue
    # Exact messages for degree, field of study, institution and graduation year to confirm.

  @pending @negative
  Scenario: Unsupported and oversized profile documents are rejected
    # File types other than .pdf, .doc and .docx, and the size limit, to confirm.

  @pending @negative
  Scenario: Rates outside the allowed range are rejected
    # The message and the boundaries to confirm on the live app.

  @pending @negative
  Scenario: Profile links must be valid URLs
    # LinkedIn, GitHub and website formats and messages to confirm.
