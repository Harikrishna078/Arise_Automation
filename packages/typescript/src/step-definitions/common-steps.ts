import { Given, When, Then } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { PageFactory } from '../utilities/page-factory';
import { resolveLocator } from '../utils/locator-map';

Given('I open the application', async function (this: CustomWorld) {
  const actions = PageFactory.getPage('home', this.backend, this.config);
  await actions.openApp();
});

When('I login as {string}', async function (this: CustomWorld, role: string) {
  const actions = PageFactory.getPage('login', this.backend, this.config);
  await actions.openApp();
  await actions.loginAs(role);
});

When('I click {string}', async function (this: CustomWorld, name: string) {
  const key = name.toLowerCase().replace(/\s+/g, '');
  try {
    const locator = resolveLocator('common', key);
    await this.backend.click(locator);
  } catch {
    await this.backend.click(`[data-testid="${name}"]`);
  }
});

When('I enter {string} in {string}', async function (this: CustomWorld, value: string, field: string) {
  const key = field.toLowerCase().replace(/\s+/g, '');
  try {
    const locator = resolveLocator('common', key);
    await this.backend.type(locator, value);
  } catch {
    await this.backend.type(`[name="${field}"]`, value);
  }
});

Then('I should see page title containing {string}', async function (this: CustomWorld, text: string) {
  const title = await this.backend.getTitle();
  if (!title.includes(text)) {
    throw new Error(`Expected title to contain "${text}" but got "${title}"`);
  }
});

Then('I should see {string}', async function (this: CustomWorld, text: string) {
  const url = await this.backend.getCurrentUrl();
  const title = await this.backend.getTitle();
  if (!title.includes(text) && !url.includes(text)) {
    throw new Error(`Expected to see "${text}" in title or URL`);
  }
});

Then('I should be on page {string}', async function (this: CustomWorld, page: string) {
  const title = await this.backend.getTitle();
  const url = await this.backend.getCurrentUrl();
  if (!title.toLowerCase().includes(page.toLowerCase()) && !url.toLowerCase().includes(page.toLowerCase())) {
    throw new Error(`Expected page "${page}" — title: ${title}, url: ${url}`);
  }
});

Then('I open {string}', async function (this: CustomWorld, pageName: string) {
  PageFactory.getPage(pageName, this.backend, this.config);
});
