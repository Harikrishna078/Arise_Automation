import { Given, When, Then } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { PageFactory } from '../utilities/page-factory';

function expect(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

Given('I open the Arise HALO home page', async function (this: CustomWorld) {
  await this.backend.navigate(this.config.getBaseUrl());
});

When('I click Register to start registration', async function (this: CustomWorld) {
  await PageFactory.getRegistrationPage(this.backend).clickRegister();
});

Then('the Registration Start modal should be displayed', async function (this: CustomWorld) {
  const page = PageFactory.getRegistrationPage(this.backend);
  expect(await page.isStartModalVisible(), 'Registration Start modal not visible');
  expect(await page.isVisible('startModalCloseButton'), 'Modal close button not visible');
});

const cards: Record<string, { card: string; title: string; description: string; action: string }> = {
  'Manual fill': {
    card: 'manualFillCard',
    title: 'manualFillCardTitle',
    description: 'manualFillCardDescription',
    action: 'manualFillCardAction',
  },
  'Fill from existing document': {
    card: 'documentFillCard',
    title: 'documentFillCardTitle',
    description: 'documentFillCardDescription',
    action: 'documentFillCardAction',
  },
};

Then(
  'the {string} option card should be displayed with its description',
  async function (this: CustomWorld, name: string) {
    const keys = cards[name];
    expect(!!keys, `Unknown option card "${name}"`);
    const page = PageFactory.getRegistrationPage(this.backend);
    for (const key of [keys.card, keys.title, keys.description, keys.action]) {
      expect(await page.isVisible(key), `"${name}" card element "${key}" not visible`);
    }
  },
);

Then('the faster setup recommendation note should be displayed below the cards', async function (this: CustomWorld) {
  const page = PageFactory.getRegistrationPage(this.backend);
  expect(await page.isVisible('startModalNote'), 'Recommendation note not visible');
});

Then('the Continue an existing registration link should be displayed', async function (this: CustomWorld) {
  const page = PageFactory.getRegistrationPage(this.backend);
  expect(await page.isVisible('continueExistingLink'), 'Continue an existing registration link not visible');
});

When('I click the Continue an existing registration link', async function (this: CustomWorld) {
  await PageFactory.getRegistrationPage(this.backend).clickKey('continueExistingLink');
});

When('I click the Manual fill option', async function (this: CustomWorld) {
  await PageFactory.getRegistrationPage(this.backend).clickKey('manualFillCard');
});

When('I click the Fill from existing document option', async function (this: CustomWorld) {
  await PageFactory.getRegistrationPage(this.backend).clickKey('documentFillCard');
});

Then('the Verify your email screen should be displayed', async function (this: CustomWorld) {
  const page = PageFactory.getRegistrationPage(this.backend);
  await page.waitForVerifyEmail();
  for (const key of ['verifyFirstName', 'verifyLastName', 'verifyEmail', 'sendCodeButton', 'verifyBackButton']) {
    expect(await page.isVisible(key), `Verify email element "${key}" not visible`);
  }
});

Then('the registration wizard should show {string}', async function (this: CustomWorld, text: string) {
  const page = PageFactory.getRegistrationPage(this.backend);
  const actual = (await page.textOf('stepIndicator')).trim();
  expect(actual === text, `Expected step indicator "${text}" but got "${actual}"`);
});

When('I go back from the Verify your email screen', async function (this: CustomWorld) {
  await PageFactory.getRegistrationPage(this.backend).clickKey('verifyBackButton');
});
