import { BasePage } from './base-page';
import { resolveLocator, resolveLocatorWith } from '../utils/locator-map';
import { IAutomationBackend } from '../core/backends/iautomation-backend';
import { Applicant } from '../utilities/applicant';

const MODULE = 'arise-registration';

export class RegistrationPage extends BasePage {
  constructor(backend: IAutomationBackend) {
    super(backend);
  }

  private loc(key: string): string {
    return resolveLocator(MODULE, key);
  }

  async clickRegister(): Promise<void> {
    await this.waitFor(this.loc('homeRegisterButton'));
    await this.click(this.loc('homeRegisterButton'));
  }

  async isStartModalVisible(): Promise<boolean> {
    await this.waitFor(this.loc('startModalHeading'));
    return this.backend.isVisible(this.loc('startModalHeading'));
  }

  async isVisible(key: string): Promise<boolean> {
    return this.backend.isVisible(this.loc(key));
  }

  async textOf(key: string): Promise<string> {
    return this.getText(this.loc(key));
  }

  async clickKey(key: string): Promise<void> {
    await this.waitFor(this.loc(key));
    await this.click(this.loc(key));
  }

  async waitForVerifyEmail(): Promise<void> {
    await this.waitFor(this.loc('verifyEmailHeading'));
  }

  // ---- Email verification -------------------------------------------------

  /** Types the details and presses Send code. Returns the time just before sending, to match the email. */
  async requestCode(firstName: string, lastName: string, email: string): Promise<Date> {
    await this.waitForVerifyEmail();
    await this.type(this.loc('verifyFirstName'), firstName);
    await this.type(this.loc('verifyLastName'), lastName);
    await this.type(this.loc('verifyEmail'), email);
    const sentAt = new Date();
    await this.click(this.loc('sendCodeButton'));
    return sentAt;
  }

  /** After Send code: either the app refuses ("This email is already registered") or it sends a code. */
  async waitForCodeRequestOutcome(timeoutMs = 45_000): Promise<'already-registered' | 'code-sent'> {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (await this.backend.isVisible(this.loc('verifyCodeInput'))) return 'code-sent';
      if (await this.backend.isVisible(resolveLocatorWith(MODULE, 'messageText', { text: 'This email is already registered' }))) {
        return 'already-registered';
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    throw new Error(`Neither the code box nor "already registered" appeared within ${timeoutMs / 1000}s`);
  }

  async enterVerificationCode(code: string): Promise<void> {
    await this.waitFor(this.loc('verifyCodeInput'));
    await this.type(this.loc('verifyCodeInput'), code);
    await this.click(this.loc('verifyCodeButton'));
  }

  /**
   * Waits until the "Verify your email" box has closed. Step 1 is already on the page behind that box, so its
   * heading is not proof that the code was accepted. A rejected code is reported as such.
   */
  async waitForEmailVerified(timeoutMs = 45_000): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (!(await this.backend.isVisible(this.loc('verifyEmailHeading')))) return;
      if (await this.backend.isVisible(resolveLocatorWith(MODULE, 'errorMessage', { text: 'Invalid or expired code' }))) {
        throw new Error('The email code was rejected as invalid or expired (a code from an earlier request may have been used)');
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    throw new Error(`The "Verify your email" box did not close within ${timeoutMs / 1000}s after entering the code`);
  }

  async waitForPersonalInformation(): Promise<void> {
    await this.waitFor(this.loc('step1Heading'), 60_000);
  }

  /**
   * Closes the registration popups the way a person would after a refused email: Back in the "Verify your email"
   * popup returns to the start popup, and Close there returns to the home page.
   */
  async closeRegistrationPopups(): Promise<void> {
    await this.clickKey('verifyBackButton');
    await this.clickKey('startModalCloseButton');
    await this.waitFor(this.loc('homeSignInLink'), 30_000);
  }

  /** The "Sign in" link in the home page header. */
  async clickSignIn(): Promise<void> {
    await this.clickKey('homeSignInLink');
  }

  /** The cookie banner may or may not be shown; closing it keeps it from covering buttons. */
  async rejectCookiesIfShown(): Promise<void> {
    if (await this.backend.isVisible(this.loc('cookieReject'))) {
      await this.click(this.loc('cookieReject'));
    }
  }

  /** A validation message: the app marks these with data-field-error, so placeholders with the same words don't match. */
  async expectMessage(text: string, timeoutMs = 15_000): Promise<void> {
    try {
      await this.waitFor(resolveLocatorWith(MODULE, 'errorMessage', { text }), Math.min(timeoutMs, 8_000));
    } catch {
      // Some messages (for example "This email is already registered") are not marked as field errors.
      await this.waitFor(resolveLocatorWith(MODULE, 'messageText', { text }), timeoutMs);
    }
  }

  // ---- Shared helpers -------------------------------------------------------

  /** Opens a drop-down and picks an option by its visible text. */
  async pick(comboboxLocator: string, optionText: string): Promise<void> {
    await this.waitFor(comboboxLocator);
    await this.click(comboboxLocator);
    const option = resolveLocatorWith(MODULE, 'optionByText', { text: optionText });
    await this.waitFor(option);
    await this.click(option);
  }

  async continueToNextStep(): Promise<void> {
    await this.click(this.loc('continueButton'));
  }

  /**
   * Presses Continue and waits for the next step. A click can land while the form is still re-rendering
   * after a change (for example new years of experience), so it is pressed once more if nothing happened.
   */
  async continueUntilShown(nextStepLocator: string): Promise<void> {
    await this.continueToNextStep();
    try {
      await this.waitFor(nextStepLocator, 10_000);
      return;
    } catch {
      /* the first click may have been lost; try again below */
    }
    await this.continueToNextStep();
    await this.waitFor(nextStepLocator, 30_000);
  }

  /** For steps that pressed Continue earlier: wait for Step 3, pressing Continue again once if it did not open. */
  async reachFinalSteps(): Promise<void> {
    try {
      await this.waitFor(this.loc('gdprCheckbox'), 10_000);
      return;
    } catch {
      /* the earlier click may have been lost */
    }
    await this.continueToNextStep();
    await this.waitFor(this.loc('gdprCheckbox'), 30_000);
  }

  // ---- Field-level checks (used by the field validation features) -----------

  private static readonly INPUT_KEYS: Record<string, string> = {
    'First name': 'firstNameInput',
    'Middle name': 'middleNameInput',
    'Last name': 'lastNameInput',
    Address: 'addressLine1',
    City: 'cityInput',
    'ZIP code': 'zipInput',
    Phone: 'phoneInput',
    SSN: 'ssnInput',
    'Years of experience': 'yearsInput',
    'License number': 'licenseNumberInput',
  };

  /** The label text that starts each field's label on the page, used to find the message under it. */
  private static readonly FIELD_LABELS: Record<string, string> = {
    'Date of birth': 'Date of birth',
    Address: 'Address line 1',
    City: 'City',
    State: 'State/Province',
    'ZIP code': 'Postal/ZIP code',
    Phone: 'Phone number',
    SSN: 'SSN / Tax ID',
    'License number': 'License / certification number',
    'License state': 'License state',
    'Years of experience': 'Years of experience',
  };

  private static readonly DROPDOWN_KEYS: Record<string, string> = {
    'Time zone': 'timeZoneCombobox',
    State: 'stateCombobox',
    Industry: 'industryCombobox',
    Role: 'roleCombobox',
    'Degree type': 'degreeCombobox',
    'License state': 'licenseStateCombobox',
  };

  /** True when a message can be located under this field (some fields have no message label mapped). */
  hasMessageLabel(field: string): boolean {
    return field in RegistrationPage.FIELD_LABELS;
  }

  private inputKey(field: string): string {
    const key = RegistrationPage.INPUT_KEYS[field];
    if (!key) throw new Error(`Unknown field "${field}". Known fields: ${Object.keys(RegistrationPage.INPUT_KEYS).join(', ')}`);
    return key;
  }

  private messageLocator(field: string, text: string): string {
    const label = RegistrationPage.FIELD_LABELS[field];
    if (!label) throw new Error(`Unknown field "${field}" for messages. Known: ${Object.keys(RegistrationPage.FIELD_LABELS).join(', ')}`);
    return resolveLocatorWith(MODULE, 'fieldMessage', { label, max: String(label.length + 6), text });
  }

  async typeInField(field: string, value: string): Promise<void> {
    const locator = this.loc(this.inputKey(field));
    await this.waitFor(locator);
    await this.type(locator, value);
  }

  async valueOfField(field: string): Promise<string> {
    return this.getValue(this.loc(this.inputKey(field)));
  }

  async expectFieldMessage(field: string, text: string, timeoutMs = 10_000): Promise<void> {
    await this.waitFor(this.messageLocator(field, text), timeoutMs);
  }

  /** No warning (the ⚠ mark) is shown under the field. A short pause lets a late message appear first. */
  async expectNoFieldError(field: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    if (await this.backend.isVisible(this.messageLocator(field, '⚠'))) {
      throw new Error(`Expected no message under "${field}" but a warning is shown`);
    }
  }

  async enterDateOfBirth(month: string, day: string, year: string): Promise<void> {
    if (month) await this.pick(this.loc('dobMonth'), month);
    await this.type(this.loc('dobDay'), day);
    await this.type(this.loc('dobYear'), year);
  }

  async seniorityText(): Promise<string> {
    return (await this.getText(this.loc('seniorityLevel'))).trim();
  }

  async isSmsConsentChecked(): Promise<boolean> {
    return this.backend.isVisible(this.loc('smsConsentChecked'));
  }

  async expectVisibleText(text: string, timeoutMs = 10_000): Promise<void> {
    await this.waitFor(resolveLocatorWith(MODULE, 'messageText', { text }), timeoutMs);
  }

  async isTextVisible(text: string): Promise<boolean> {
    return this.backend.isVisible(resolveLocatorWith(MODULE, 'messageText', { text }));
  }

  /** Opens a drop-down so its options can be checked, e.g. "Time zone". */
  async openDropdown(name: string): Promise<void> {
    const key = RegistrationPage.DROPDOWN_KEYS[name];
    if (!key) throw new Error(`Unknown drop-down "${name}". Known: ${Object.keys(RegistrationPage.DROPDOWN_KEYS).join(', ')}`);
    await this.waitFor(this.loc(key));
    await this.click(this.loc(key));
  }

  async isOptionOffered(option: string): Promise<boolean> {
    return this.backend.isVisible(resolveLocatorWith(MODULE, 'optionByText', { text: option }));
  }

  async waitForOption(option: string): Promise<void> {
    await this.waitFor(resolveLocatorWith(MODULE, 'optionByText', { text: option }), 10_000);
  }

  async isCertificationOffered(name: string): Promise<boolean> {
    return this.backend.isVisible(resolveLocatorWith(MODULE, 'certificationChip', { text: name }));
  }

  // ---- Step 1: Personal information ---------------------------------------

  async fillPersonalInformation(applicant: Applicant): Promise<void> {
    await this.waitForPersonalInformation();
    await this.pick(this.loc('dobMonth'), applicant.dob.month);
    await this.type(this.loc('dobDay'), applicant.dob.day);
    await this.type(this.loc('dobYear'), applicant.dob.year);
    await this.type(this.loc('addressLine1'), applicant.address);
    await this.type(this.loc('cityInput'), applicant.city);
    await this.pick(this.loc('stateCombobox'), applicant.state);
    await this.type(this.loc('zipInput'), applicant.zip);
    await this.type(this.loc('phoneInput'), applicant.phone);
    await this.type(this.loc('ssnInput'), applicant.ssn);
    await this.pick(this.loc('timeZoneCombobox'), applicant.timeZone);
  }

  expertiseLocator(): string {
    return this.loc('industryCombobox');
  }

  finalStepsLocator(): string {
    return this.loc('gdprCheckbox');
  }

  reviewLocator(): string {
    return this.loc('submitRegistrationButton');
  }

  async isPersonalInformationShown(): Promise<boolean> {
    return this.backend.isVisible(this.loc('step1Heading'));
  }

  async isExpertiseShown(): Promise<boolean> {
    return this.backend.isVisible(this.loc('industryCombobox'));
  }

  async goBack(): Promise<void> {
    await this.click(this.loc('backButton'));
  }

  /** Clicking the page title closes an open drop-down without choosing anything. */
  async closeOpenDropdown(): Promise<void> {
    await this.click(this.loc('pageTitle'));
  }

  async waitForExpertise(): Promise<void> {
    await this.waitFor(this.loc('industryCombobox'), 30_000);
  }

  // ---- Step 2: Expertise & background -------------------------------------

  async chooseIndustryAndRole(industry: string, role: string): Promise<void> {
    await this.pick(this.loc('industryCombobox'), industry);
    await this.pick(this.loc('roleCombobox'), role);
  }

  async enterYearsOfExperience(years: number): Promise<void> {
    await this.type(this.loc('yearsInput'), String(years));
  }

  async addEducation(applicant: Applicant): Promise<void> {
    await this.click(this.loc('addEducationButton'));
    await this.pick(this.loc('degreeCombobox'), applicant.education.degree);
    await this.type(this.loc('fieldOfStudyInput'), applicant.education.field);
    await this.type(this.loc('institutionInput'), applicant.education.institution);
    await this.pick(this.loc('graduationYearCombobox'), applicant.education.graduationYear);
  }

  async uploadProfileDocument(filePath: string): Promise<void> {
    await this.uploadFile(this.loc('profileDocumentInput'), filePath);
  }

  async enterLicense(licenseNumber: string, licenseState: string): Promise<void> {
    await this.waitFor(this.loc('licenseNumberInput'));
    await this.type(this.loc('licenseNumberInput'), licenseNumber);
    await this.pick(this.loc('licenseStateCombobox'), licenseState);
  }

  /**
   * Makes sure a certification is selected. The app can tick it by itself (for example RN License once an RN
   * license number is entered), and clicking a selected chip would clear it, so click only when it is not selected.
   */
  async chooseCertification(name: string): Promise<void> {
    const chip = resolveLocatorWith(MODULE, 'certificationChip', { text: name });
    const selected = resolveLocatorWith(MODULE, 'certificationChipSelected', { text: name });
    await this.waitFor(chip, 30_000);
    for (let attempt = 0; attempt < 3; attempt += 1) {
      if (await this.backend.isVisible(selected)) return;
      await this.click(chip);
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
    if (!(await this.backend.isVisible(selected))) {
      throw new Error(`The "${name}" certification could not be selected`);
    }
  }

  /** Everything on Step 2 except the years of experience and the Continue button. */
  async fillExpertiseDetails(applicant: Applicant, options: { skipIndustryAndRole?: boolean } = {}): Promise<void> {
    await this.waitForExpertise();
    if (!options.skipIndustryAndRole) {
      await this.chooseIndustryAndRole(applicant.industry, applicant.role);
    }
    await this.addEducation(applicant);
    await this.uploadProfileDocument(applicant.profileDocumentPath);
    if (applicant.licenseNumber && applicant.licenseState) {
      await this.enterLicense(applicant.licenseNumber, applicant.licenseState);
    }
    if (applicant.certification) {
      await this.chooseCertification(applicant.certification);
    }
  }

  // ---- Step 3: Final steps ------------------------------------------------

  async waitForFinalSteps(): Promise<void> {
    await this.waitFor(this.loc('gdprCheckbox'), 30_000);
  }

  async acknowledgeFinalSteps(includeHipaa: boolean): Promise<void> {
    await this.waitForFinalSteps();
    await this.click(this.loc('gdprCheckbox'));
    if (includeHipaa) {
      await this.click(this.loc('hipaaCheckbox'));
    }
  }

  // ---- Step 4: Review & submit --------------------------------------------

  async waitForReview(): Promise<void> {
    await this.waitFor(this.loc('submitRegistrationButton'), 30_000);
  }

  async reviewValue(label: string): Promise<string> {
    const value = await this.getText(resolveLocatorWith(MODULE, 'reviewValue', { label }));
    return value.trim();
  }

  async tickAllAgreementsSubmitAndConfirm(): Promise<void> {
    await this.waitForReview();
    await this.click(this.loc('agreementTermsCheckbox'));
    await this.click(this.loc('agreementNdaCheckbox'));
    await this.click(this.loc('agreementContractorCheckbox'));
    await this.click(this.loc('submitRegistrationButton'));
    await this.click(this.loc('confirmSubmitButton'));
  }
}
