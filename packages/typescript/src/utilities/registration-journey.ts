import { CustomWorld } from '../support/world';
import { PageFactory } from './page-factory';
import { Applicant } from './applicant';
import { latestMailUid, waitForEmailCode } from './mail-reader';
import { secondsLeftInStep, totpCode } from './totp';

/** Reusable stretches of the registration journey, used by the e2e steps. */

export function requireApplicant(world: CustomWorld): Applicant {
  if (!world.applicant) {
    throw new Error('No applicant yet: start the scenario with a "Given a new US applicant ..." step');
  }
  return world.applicant;
}

function appHost(world: CustomWorld): string {
  return new URL(world.config.getBaseUrl()).host;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ---- Registration wizard ---------------------------------------------------

/** Home page, Register, Manual fill: ends on the "Verify your email" screen. */
export async function startManualRegistration(world: CustomWorld): Promise<void> {
  const registration = PageFactory.getRegistrationPage(world.backend);
  await world.backend.navigate(world.config.getBaseUrl());
  await registration.clickRegister();
  await registration.clickKey('manualFillCard');
  await registration.waitForVerifyEmail();
}

/** Types the name and email, reads the code from the mailbox and verifies. Ends on Step 1. */
export async function verifyApplicantEmail(world: CustomWorld): Promise<void> {
  const applicant = requireApplicant(world);
  const registration = PageFactory.getRegistrationPage(world.backend);
  const afterUid = await latestMailUid();
  const sentAt = await registration.requestCode(applicant.firstName, applicant.lastName, applicant.email);
  // Fail fast: an already registered email gets no code, so waiting for the mailbox would only time out vaguely.
  if ((await registration.waitForCodeRequestOutcome()) === 'already-registered') {
    throw new Error(
      `"${applicant.email}" is already registered, so no code was sent and a new registration is impossible. ` +
        'Delete this email\'s registration record in the admin portal and run again (this scenario needs a fresh record).',
    );
  }
  const code = await waitForEmailCode(applicant.email, sentAt, { afterUid });
  await registration.enterVerificationCode(code);
  await registration.waitForEmailVerified();
  await registration.waitForPersonalInformation();
  await registration.rejectCookiesIfShown();
}

export async function completePersonalInformation(world: CustomWorld): Promise<void> {
  const applicant = requireApplicant(world);
  const registration = PageFactory.getRegistrationPage(world.backend);
  await registration.fillPersonalInformation(applicant);
  await registration.continueUntilShown(registration.expertiseLocator());
}

export async function completeExpertise(world: CustomWorld): Promise<void> {
  const applicant = requireApplicant(world);
  const registration = PageFactory.getRegistrationPage(world.backend);
  await registration.fillExpertiseDetails(applicant);
  await registration.enterYearsOfExperience(applicant.years);
  await registration.continueUntilShown(registration.finalStepsLocator());
}

export async function completeFinalSteps(world: CustomWorld): Promise<void> {
  const applicant = requireApplicant(world);
  const registration = PageFactory.getRegistrationPage(world.backend);
  await registration.acknowledgeFinalSteps(applicant.hipaa);
  await registration.continueUntilShown(registration.reviewLocator());
}

export async function submitRegistration(world: CustomWorld): Promise<void> {
  await PageFactory.getRegistrationPage(world.backend).tickAllAgreementsSubmitAndConfirm();
}

/**
 * Makes sure the test email is registered, without setting up its portal account. If it is already registered nothing
 * more is done. If not (for example the record was just deleted), the registration is completed up to Confirm & submit,
 * which leaves the MSA signing page open, unsigned.
 */
export async function ensureEmailIsRegistered(world: CustomWorld): Promise<'already-registered' | 'registered-now'> {
  const applicant = requireApplicant(world);
  const registration = PageFactory.getRegistrationPage(world.backend);
  await startManualRegistration(world);
  const afterUid = await latestMailUid();
  const sentAt = await registration.requestCode(applicant.firstName, applicant.lastName, applicant.email);
  if ((await registration.waitForCodeRequestOutcome()) === 'already-registered') return 'already-registered';

  const code = await waitForEmailCode(applicant.email, sentAt, { afterUid });
  await registration.enterVerificationCode(code);
  await registration.waitForEmailVerified();
  await registration.waitForPersonalInformation();
  await registration.rejectCookiesIfShown();
  await completePersonalInformation(world);
  await completeExpertise(world);
  await completeFinalSteps(world);
  await submitRegistration(world);
  await PageFactory.getMsaPage(world.backend).isSigningPageShown();
  return 'registered-now';
}

/** Everything from the home page up to and including Confirm & submit (the MSA page opens next). */
export async function registerThroughSubmit(world: CustomWorld): Promise<void> {
  await startManualRegistration(world);
  await verifyApplicantEmail(world);
  await completePersonalInformation(world);
  await completeExpertise(world);
  await completeFinalSteps(world);
  await submitRegistration(world);
  await PageFactory.getMsaPage(world.backend).isSigningPageShown();
}

// ---- MSA ---------------------------------------------------------------------

export async function signMsa(world: CustomWorld): Promise<void> {
  const msa = PageFactory.getMsaPage(world.backend);
  await msa.acceptDisclosure();
  await msa.signAndConfirm();
  await msa.waitForReturnToApp(appHost(world));
}

// ---- Portal account setup -------------------------------------------------------

/** Portal access, "Set up your account": email code, password and authenticator. Ends signed in. */
export async function setUpPortalAccount(world: CustomWorld): Promise<void> {
  const applicant = requireApplicant(world);
  const portal = PageFactory.getPortalPage(world.backend);

  // After signing the MSA the app sends the browser to portal access with start=activate and carries on by itself.
  // Opening a fresh portal access page then would drop that, so only open it when we did not come from signing.
  const comingFromSigning = (await portal.currentUrl()).includes('start=activate');
  if (!comingFromSigning) {
    await portal.openPortalAccess(world.config.getBaseUrl(), world.config.get<string>('routes.portalAccess', 'portal/access'));
  }
  await enterEmailAndVerifyCode(world);
  await createPasswordAndAuthenticator(world);
}

/** Account setup, first half: the email, the code sent to it, ending on "Create your password". */
export async function enterEmailAndVerifyCode(world: CustomWorld): Promise<void> {
  const applicant = requireApplicant(world);
  const portal = PageFactory.getPortalPage(world.backend);
  const afterUid = await latestMailUid();
  const sentAt = await portal.requestSetupCode(applicant.email);
  await portal.waitForCodeBox();
  const code = await waitForEmailCode(applicant.email, sentAt, { afterUid });
  await portal.enterSetupCode(code);
  await portal.waitForCreatePassword();
}

/** Account setup, second half: the password and the authenticator. Ends signed in to the portal. */
export async function createPasswordAndAuthenticator(world: CustomWorld): Promise<void> {
  const applicant = requireApplicant(world);
  const portal = PageFactory.getPortalPage(world.backend);
  await portal.createPassword(applicant.password);

  const setupKey = await portal.readAuthenticatorKey();
  world.authenticatorKey = setupKey;
  // A code that is about to change can expire before it is checked, so wait for a fresh one.
  if (secondsLeftInStep() < 5) await sleep(6000);
  const setupCode = totpCode(setupKey);
  await portal.finishAuthenticatorSetup(setupCode);

  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    const url = await portal.currentUrl();
    if (!url.includes('portal/access')) return;
    await sleep(500);
  }
  throw new Error('Account setup did not finish: the page is still on portal access');
}

/** A registered applicant who signed the MSA and finished account setup (ends on the score dashboard). */
export async function registerSignAndSetUp(world: CustomWorld): Promise<void> {
  await registerThroughSubmit(world);
  await signMsa(world);
  await setUpPortalAccount(world);
}
