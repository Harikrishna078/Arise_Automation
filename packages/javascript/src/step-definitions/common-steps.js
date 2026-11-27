const { Given, Then } = require('@cucumber/cucumber');

Given('I open the application', async function () {
  await this.backend.navigate(this.config.getBaseUrl());
});

Then('I should see page title containing {string}', async function (text) {
  const title = await this.backend.getTitle();
  if (!title.includes(text)) throw new Error(`Expected "${text}" in title "${title}"`);
});
