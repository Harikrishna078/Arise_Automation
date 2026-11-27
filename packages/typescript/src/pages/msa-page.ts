import { BasePage } from './base-page';
import { resolveLocator } from '../utils/locator-map';
import { IAutomationBackend } from '../core/backends/iautomation-backend';

const MODULE = 'arise-msa';

/** The MSA signing page (OneSpan / Conga Sign sandbox). */
export class MsaPage extends BasePage {
  constructor(backend: IAutomationBackend) {
    super(backend);
  }

  private loc(key: string): string {
    return resolveLocator(MODULE, key);
  }

  /** The signing session expires if the page is left open, so sign as soon as it opens. */
  async waitForSigningPage(): Promise<void> {
    await this.waitFor(this.loc('consentCheckbox'), 90_000);
  }

  async isSigningPageShown(): Promise<boolean> {
    await this.waitForUrlContaining('esignlive.com', 90_000);
    return true;
  }

  async acceptDisclosure(): Promise<void> {
    await this.waitForSigningPage();
    await this.click(this.loc('consentCheckbox'));
    await this.click(this.loc('acceptButton'));
  }

  /**
   * Declines the signing: tick the disclosure, open More Actions, choose "Decline To Sign", give the reason the form
   * requires (Decline stays disabled until one is typed) and press Decline. The app then returns to its own site.
   */
  async declineToSign(reason: string, appHost: string): Promise<void> {
    await this.waitForSigningPage();
    await this.click(this.loc('consentCheckbox'));
    await this.click(this.loc('moreActionsButton'));
    await this.click(this.loc('declineMenuItem'));
    await this.waitFor(this.loc('declineReasonInput'), 30_000);
    await this.type(this.loc('declineReasonInput'), reason);
    await this.click(this.loc('declineButton'));
    await this.waitForReturnToApp(appHost);
  }

  async signAndConfirm(): Promise<void> {
    await this.waitFor(this.loc('nextFieldButton'), 60_000);
    await this.click(this.loc('nextFieldButton'));
    await this.waitFor(this.loc('signButton'), 30_000);
    await this.click(this.loc('signButton'));
    await this.waitFor(this.loc('confirmButton'), 30_000);
    await this.click(this.loc('confirmButton'));
  }

  /** After signing the app takes the applicant back; wait until the browser is really on the app's own host. */
  async waitForReturnToApp(appHost: string): Promise<void> {
    await this.waitForHost(appHost, 90_000);
  }
}
