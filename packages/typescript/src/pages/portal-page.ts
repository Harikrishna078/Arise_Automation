import { BasePage } from './base-page';
import { resolveLocator, resolveLocatorWith } from '../utils/locator-map';
import { IAutomationBackend } from '../core/backends/iautomation-backend';

const MODULE = 'arise-portal';

export class PortalPage extends BasePage {
  constructor(backend: IAutomationBackend) {
    super(backend);
  }

  private loc(key: string): string {
    return resolveLocator(MODULE, key);
  }

  async openPortalAccess(baseUrl: string, accessPath: string): Promise<void> {
    await this.backend.navigate(new URL(accessPath, baseUrl).toString());
  }

  async openPortal(baseUrl: string, portalPath: string): Promise<void> {
    await this.backend.navigate(new URL(portalPath, baseUrl).toString());
  }

  async expectMessage(text: string, timeoutMs = 15_000): Promise<void> {
    await this.waitFor(resolveLocatorWith(MODULE, 'messageText', { text }), timeoutMs);
  }

  // ---- Account setup (email code, password, authenticator) -----------------

  /** On Portal access, chooses "Registered but haven't set a password? Set up your account". */
  async chooseSetUpAccount(): Promise<void> {
    await this.waitFor(this.loc('setUpAccountLink'), 30_000);
    await this.click(this.loc('setUpAccountLink'));
    await this.waitFor(this.loc('accessEmailInput'), 30_000);
  }

  async isSignedInToPortal(): Promise<boolean> {
    const url = await this.backend.getCurrentUrl();
    const path = new URL(url).pathname;
    return path.startsWith('/portal') && !path.startsWith('/portal/access');
  }

  /**
   * Waits for the first screen of account setup. Portal access shows a "Set up your account" link; after
   * signing the MSA the app may open the email entry directly, so either can come first.
   */
  async waitForAccountSetupStart(timeoutMs = 45_000): Promise<'link' | 'email'> {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (await this.backend.isVisible(this.loc('accessEmailInput'))) return 'email';
      if (await this.backend.isVisible(this.loc('setUpAccountLink'))) return 'link';
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    const url = await this.backend.getCurrentUrl();
    throw new Error(`Account setup did not start within ${timeoutMs / 1000}s: neither the "Set up your account" link nor the email box appeared (on ${url})`);
  }

  /** Chooses "Set up your account" when shown, enters the email and presses Send code. Returns the time just before sending. */
  async requestSetupCode(email: string): Promise<Date> {
    if ((await this.waitForAccountSetupStart()) === 'link') {
      await this.click(this.loc('setUpAccountLink'));
    }
    await this.waitFor(this.loc('accessEmailInput'));
    await this.type(this.loc('accessEmailInput'), email);
    const sentAt = new Date();
    await this.click(this.loc('sendCodeButton'));
    return sentAt;
  }

  /**
   * After Send code the app shows the code box, or refuses because the account already has a password ("This account
   * is already set up"), in which case no code is ever sent. Waiting 3 minutes for a code that cannot come is pointless.
   */
  async waitForCodeBox(timeoutMs = 45_000): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (await this.backend.isVisible(this.loc('otpInput'))) return;
      if (await this.backend.isVisible(resolveLocatorWith(MODULE, 'messageText', { text: 'already set up' }))) {
        throw new Error(
          'The portal account for this email is already set up, so no code was sent. ' +
            'Use an email that is registered but whose account is not set up yet (delete the record and register it again).',
        );
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    throw new Error(`The code box did not appear within ${timeoutMs / 1000}s after pressing Send code`);
  }

  async enterSetupCode(code: string): Promise<void> {
    await this.waitFor(this.loc('otpInput'));
    await this.type(this.loc('otpInput'), code);
    await this.click(this.loc('verifyButton'));
  }

  async waitForCreatePassword(): Promise<void> {
    await this.waitFor(this.loc('createPasswordHeading'), 30_000);
  }

  async createPassword(password: string): Promise<void> {
    await this.waitForCreatePassword();
    await this.type(this.loc('passwordInput'), password);
    await this.type(this.loc('confirmPasswordInput'), password);
    await this.click(this.loc('continueButton'));
  }

  async readAuthenticatorKey(): Promise<string> {
    await this.waitFor(this.loc('authenticatorKey'), 30_000);
    return (await this.getText(this.loc('authenticatorKey'))).trim();
  }

  async finishAuthenticatorSetup(code: string): Promise<void> {
    await this.type(this.loc('authenticatorInput'), code);
    await this.click(this.loc('finishSetupButton'));
  }

  // ---- Portal and dashboard -------------------------------------------------

  async isMsaPromptShown(): Promise<boolean> {
    await this.waitFor(this.loc('msaPromptHeading'), 30_000);
    return this.backend.isVisible(this.loc('msaPromptHeading'));
  }

  async isMsaUnlockNoteShown(): Promise<boolean> {
    return this.backend.isVisible(this.loc('msaUnlockNote'));
  }

  async clickReviewAndSign(): Promise<void> {
    await this.waitFor(this.loc('reviewAndSignButton'));
    await this.click(this.loc('reviewAndSignButton'));
  }

  async waitForScoreDashboard(): Promise<void> {
    await this.waitFor(this.loc('registrationCompleteHeading'), 60_000);
  }

  /** The dashboard shows its heading first and fills in the rest after a moment, so wait for the element. */
  private async appearsWithin(locator: string, timeoutMs = 30_000): Promise<boolean> {
    try {
      await this.waitFor(locator, timeoutMs);
      return true;
    } catch {
      return false;
    }
  }

  async isAssessmentRequiredShown(): Promise<boolean> {
    return this.appearsWithin(this.loc('assessmentRequiredBadge'));
  }

  async isStartAssessmentAvailable(): Promise<boolean> {
    return this.appearsWithin(this.loc('startAssessmentButton'));
  }

  async isTwoChancesNoteShown(): Promise<boolean> {
    return this.appearsWithin(this.loc('twoChancesNote'));
  }

  async clickStartAssessment(): Promise<void> {
    await this.waitFor(this.loc('startAssessmentButton'));
    await this.click(this.loc('startAssessmentButton'));
  }

  // ---- Account on hold ------------------------------------------------------

  async waitForAccountOnHold(): Promise<void> {
    await this.waitFor(this.loc('accountOnHoldTitle'), 30_000);
  }

  async accountOnHoldMessage(): Promise<string> {
    return (await this.getText(this.loc('accountOnHoldMessage'))).trim();
  }
}
