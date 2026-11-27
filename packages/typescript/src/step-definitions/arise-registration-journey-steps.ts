import { Given, When, Then } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { PageFactory } from '../utilities/page-factory';
import { resolveLocator } from '../utils/locator-map';
import { buildApplicant, loadWrongAnswers, yearsForLevel } from '../utilities/applicant';
import {
  completeExpertise,
  completeFinalSteps,
  completePersonalInformation,
  createPasswordAndAuthenticator,
  enterEmailAndVerifyCode,
  ensureEmailIsRegistered,
  registerSignAndSetUp,
  registerThroughSubmit,
  requireApplicant,
  setUpPortalAccount,
  signMsa,
  startManualRegistration,
  submitRegistration,
  verifyApplicantEmail,
} from '../utilities/registration-journey';

// Whole journeys take several minutes (emails, e-signing), so these steps get a longer limit.
const LONG = { timeout: 600_000 };

function expect(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

// ---- Applicant -----------------------------------------------------------------

Given(
  'a new US applicant for {string} \\/ {string} with {int} years of experience',
  async function (this: CustomWorld, industry: string, role: string, years: number) {
    this.applicant = buildApplicant(role, years, industry);
  },
);

Given(
  'a new US applicant has verified their email and completed personal information',
  LONG,
  async function (this: CustomWorld) {
    this.applicant = buildApplicant('Clinical RN', 5);
    await startManualRegistration(this);
    await verifyApplicantEmail(this);
    await completePersonalInformation(this);
  },
);

Given(
  'a new US applicant has submitted their registration and reached the MSA signing page',
  LONG,
  async function (this: CustomWorld) {
    this.applicant = buildApplicant('Clinical RN', 5);
    await registerThroughSubmit(this);
  },
);

Given(
  'the test email is already registered and its portal account is not set up',
  LONG,
  async function (this: CustomWorld) {
    this.applicant = buildApplicant('Clinical RN', 5);
    // Uses the email as it is when it is already registered; registers it first (up to Submit) when it is not.
    await ensureEmailIsRegistered(this);
  },
);

Given(
  'a registered US Clinical RN at level {string} has signed the MSA and set up their account',
  LONG,
  async function (this: CustomWorld, level: string) {
    this.applicant = buildApplicant('Clinical RN', yearsForLevel(level));
    await registerSignAndSetUp(this);
    await PageFactory.getPortalPage(this.backend).waitForScoreDashboard();
  },
);

// ---- Registration wizard ---------------------------------------------------------

When('they verify their email', LONG, async function (this: CustomWorld) {
  await startManualRegistration(this);
  await verifyApplicantEmail(this);
});

When('they complete personal information', LONG, async function (this: CustomWorld) {
  await completePersonalInformation(this);
});

Given(
  'they are on expertise with industry {string} and role {string}',
  async function (this: CustomWorld, industry: string, role: string) {
    const applicant = requireApplicant(this);
    applicant.industry = industry;
    applicant.role = role;
    const registration = PageFactory.getRegistrationPage(this.backend);
    await registration.waitForExpertise();
    await registration.chooseIndustryAndRole(industry, role);
  },
);

When(
  'they enter {int} years of experience and fill the other required fields',
  async function (this: CustomWorld, years: number) {
    const applicant = requireApplicant(this);
    applicant.years = years;
    const registration = PageFactory.getRegistrationPage(this.backend);
    await registration.enterYearsOfExperience(years);
    await registration.fillExpertiseDetails(applicant, { skipIndustryAndRole: true });
  },
);

When('they enter {int} years of experience', async function (this: CustomWorld, years: number) {
  requireApplicant(this).years = years;
  await PageFactory.getRegistrationPage(this.backend).enterYearsOfExperience(years);
});

When('they continue', async function (this: CustomWorld) {
  await PageFactory.getRegistrationPage(this.backend).continueToNextStep();
});

Then('they are told {string}', async function (this: CustomWorld, message: string) {
  await PageFactory.getRegistrationPage(this.backend).expectMessage(message);
});

Then('they move to the final steps', async function (this: CustomWorld) {
  await PageFactory.getRegistrationPage(this.backend).reachFinalSteps();
});

Then(
  'the review page later shows level {string} and experience {string}',
  LONG,
  async function (this: CustomWorld, level: string, experience: string) {
    await completeFinalSteps(this);
    const registration = PageFactory.getRegistrationPage(this.backend);
    const shownLevel = await registration.reviewValue('Level');
    const shownExperience = await registration.reviewValue('Experience');
    expect(shownLevel === level, `Expected level "${level}" on the review page but saw "${shownLevel}"`);
    expect(
      shownExperience === experience,
      `Expected experience "${experience}" on the review page but saw "${shownExperience}"`,
    );
  },
);

When(
  'they complete expertise with license number {string}, license state {string} and the {string} certification',
  LONG,
  async function (this: CustomWorld, licenseNumber: string, licenseState: string, certification: string) {
    const applicant = requireApplicant(this);
    applicant.licenseNumber = licenseNumber;
    applicant.licenseState = licenseState;
    applicant.certification = certification;
    await completeExpertise(this);
  },
);

When('they acknowledge GDPR and HIPAA on the final steps', async function (this: CustomWorld) {
  const applicant = requireApplicant(this);
  applicant.hipaa = true;
  await completeFinalSteps(this);
});

When('they tick all 3 agreements, submit and confirm', async function (this: CustomWorld) {
  await submitRegistration(this);
});

// ---- MSA -------------------------------------------------------------------------

Then('they are redirected to the MSA signing page', async function (this: CustomWorld) {
  expect(await PageFactory.getMsaPage(this.backend).isSigningPageShown(), 'The MSA signing page did not open');
});

When('they accept the eSign disclosure and sign the MSA', LONG, async function (this: CustomWorld) {
  await signMsa(this);
});

Then(
  'they see {string} and a {string} button',
  async function (this: CustomWorld, prompt: string, button: string) {
    const portal = PageFactory.getPortalPage(this.backend);
    expect(prompt === 'Sign your service agreement', `Unsupported prompt "${prompt}"`);
    expect(button === 'Review & sign', `Unsupported button "${button}"`);
    expect(await portal.isMsaPromptShown(), 'The "Sign your service agreement" prompt is not shown');
    expect(await portal.isMsaUnlockNoteShown(), 'The note about access unlocking after signing is not shown');
  },
);

When(
  'they choose {string}, accept the eSign disclosure and sign the MSA',
  LONG,
  async function (this: CustomWorld, button: string) {
    expect(button === 'Review & sign', `Unsupported button "${button}"`);
    await PageFactory.getPortalPage(this.backend).clickReviewAndSign();
    await signMsa(this);
  },
);

// ---- Portal account setup -------------------------------------------------------

When(
  'they set up their portal account with email code, password and authenticator',
  LONG,
  async function (this: CustomWorld) {
    await setUpPortalAccount(this);
  },
);

When('they decline to sign the MSA with the reason {string}', LONG, async function (this: CustomWorld, reason: string) {
  const host = new URL(this.config.getBaseUrl()).host;
  await PageFactory.getMsaPage(this.backend).declineToSign(reason, host);
});

When('they go to the landing page', async function (this: CustomWorld) {
  await this.backend.navigate(this.config.getBaseUrl());
  await PageFactory.getRegistrationPage(this.backend).waitFor(
    resolveLocator('arise-registration', 'homeSignInLink'),
    30_000,
  );
});

When('they open the Expert Portal', async function (this: CustomWorld) {
  await PageFactory.getPortalPage(this.backend).openPortal(
    this.config.getBaseUrl(),
    this.config.get<string>('routes.portal', 'portal'),
  );
});

When('they try to register with that email', async function (this: CustomWorld) {
  const applicant = requireApplicant(this);
  await startManualRegistration(this);
  await PageFactory.getRegistrationPage(this.backend).requestCode(applicant.firstName, applicant.lastName, applicant.email);
});

When('they close the registration popups', async function (this: CustomWorld) {
  await PageFactory.getRegistrationPage(this.backend).closeRegistrationPopups();
});

When('they click Sign in', async function (this: CustomWorld) {
  await PageFactory.getRegistrationPage(this.backend).clickSignIn();
  await PageFactory.getPortalPage(this.backend).waitForUrlContaining('portal/access', 30_000);
});

When('they choose {string} on Portal access', async function (this: CustomWorld, choice: string) {
  expect(/Set up your account/.test(choice), `Unsupported Portal access choice "${choice}"`);
  await PageFactory.getPortalPage(this.backend).chooseSetUpAccount();
});

When('they enter their email and the code sent to it', LONG, async function (this: CustomWorld) {
  await enterEmailAndVerifyCode(this);
});

When('they create a password and set up the authenticator', LONG, async function (this: CustomWorld) {
  await createPasswordAndAuthenticator(this);
});

Then('they are signed in to the Expert Portal', async function (this: CustomWorld) {
  expect(await PageFactory.getPortalPage(this.backend).isSignedInToPortal(), 'They are not signed in to the portal');
});

// ---- Score dashboard ----------------------------------------------------------------

Then(
  'they see {string} with {string}',
  async function (this: CustomWorld, heading: string, badge: string) {
    const portal = PageFactory.getPortalPage(this.backend);
    expect(heading === 'Registration Complete', `Unsupported heading "${heading}"`);
    await portal.waitForScoreDashboard();
    expect(await portal.isAssessmentRequiredShown(), `"${badge}" is not shown on the score dashboard`);
  },
);

Then('{string} is available with two chances', async function (this: CustomWorld, button: string) {
  const portal = PageFactory.getPortalPage(this.backend);
  expect(button === 'Start Assessment', `Unsupported button "${button}"`);
  expect(await portal.isStartAssessmentAvailable(), '"Start Assessment" is not available');
  expect(await portal.isTwoChancesNoteShown(), 'The "two chances" note is not shown');
});

Then(
  'they are sent to the score dashboard at level {string}',
  async function (this: CustomWorld, level: string) {
    const portal = PageFactory.getPortalPage(this.backend);
    await portal.waitForUrlContaining('score-dashboard', 90_000);
    await portal.waitForUrlContaining(`level=${level}`, 10_000);
  },
);

// ---- Assessment ----------------------------------------------------------------------

When(
  'they start the assessment, agree to the rules and answer every question wrongly',
  LONG,
  async function (this: CustomWorld) {
    await PageFactory.getPortalPage(this.backend).clickStartAssessment();
    const assessment = PageFactory.getAssessmentPage(this.backend);
    await assessment.agreeToRulesAndStart();
    await assessment.answerEveryQuestionWrongly(loadWrongAnswers());
  },
);

Then(
  'they see {string} with score {string} and {string}',
  async function (this: CustomWorld, status: string, score: string, passMark: string) {
    const assessment = PageFactory.getAssessmentPage(this.backend);
    await assessment.expectMessage(status);
    await assessment.expectMessage(passMark);
    const percent = score.replace('%', '');
    const url = await assessment.currentUrl();
    expect(url.includes(`score_pct=${percent}`), `Expected a score of ${score} in the address but it was "${url}"`);
  },
);

Then(
  'they are asked to continue with the {string} assessment',
  async function (this: CustomWorld, level: string) {
    await PageFactory.getAssessmentPage(this.backend).expectMessage(`continue with the ${level} assessment`);
  },
);

When('they choose {string}', async function (this: CustomWorld, choice: string) {
  expect(choice === 'Reject', `Unsupported choice "${choice}"`);
  await PageFactory.getAssessmentPage(this.backend).rejectRetest();
});

Then('they see {string}', async function (this: CustomWorld, message: string) {
  await PageFactory.getAssessmentPage(this.backend).expectMessage(message);
});

Then(
  'the portal shows {string} with the date access is restored, 7 days later',
  async function (this: CustomWorld, title: string) {
    expect(title === 'Account on hold', `Unsupported title "${title}"`);
    const portal = PageFactory.getPortalPage(this.backend);
    await portal.openPortal(this.config.getBaseUrl(), this.config.get<string>('routes.portal', 'portal'));
    await portal.waitForAccountOnHold();
    const message = await portal.accountOnHoldMessage();
    const match = message.match(/restored on\s+([A-Za-z]+ \d{1,2}, \d{4})/);
    expect(!!match, `The hold message has no restore date: "${message}"`);
    const restored = new Date(`${(match as RegExpMatchArray)[1]} 12:00:00`);
    const daysAway = Math.round((restored.getTime() - Date.now()) / 86_400_000);
    expect(daysAway >= 6 && daysAway <= 8, `Expected access restored about 7 days later but it is ${daysAway} days (${message})`);
  },
);

Then('the {string} screen is shown', async function (this: CustomWorld, screen: string) {
  expect(screen === 'Create your password', `Unsupported screen "${screen}"`);
  await PageFactory.getPortalPage(this.backend).waitForCreatePassword();
});
