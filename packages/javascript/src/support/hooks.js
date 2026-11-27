const { setWorldConstructor, Before, After, BeforeAll, AfterAll, setDefaultTimeout } = require('@cucumber/cucumber');
const { ConfigManager, getRunParameters } = require('../core/config-manager');
const { PlaywrightBackend } = require('../core/backends/playwright-backend');
const { logger } = require('../core/logging-engine');

setDefaultTimeout(120000);

class CustomWorld {
  constructor({ parameters }) {
    const params = getRunParameters(parameters);
    this.config = new ConfigManager(params);
    this.backend = new PlaywrightBackend(this.config);
  }
}

setWorldConstructor(CustomWorld);

BeforeAll(async () => logger.info('=== Suite started ==='));
AfterAll(async () => { logger.info('=== Suite finished ==='); logger.close(); });

Before(async function () {
  await this.backend.launch();
});

After(async function () {
  await this.backend.quit();
});
