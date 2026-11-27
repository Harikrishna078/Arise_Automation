module.exports = {
  default: {
    paths: ['../../features/examples/**/*.feature'],
    require: ['src/support/**/*.ts', 'src/step-definitions/**/*.ts'],
    requireModule: ['tsx/cjs'],
    format: ['progress', 'summary'],
    worldParameters: {
      env: process.env.AUTO_ENV ?? 'dev',
      backend: process.env.AUTO_BACKEND ?? 'playwright',
      role: process.env.AUTO_ROLE ?? 'admin',
      browser: process.env.AUTO_BROWSER ?? 'chrome',
      headless: process.env.AUTO_HEADLESS === 'true',
    },
  },
  registration: {
    paths: ['../../features/registration/**/*.feature'],
    require: ['src/support/**/*.ts', 'src/step-definitions/**/*.ts'],
    requireModule: ['tsx/cjs'],
    format: ['progress', 'summary'],
    worldParameters: {
      env: 'halo-dev2',
      backend: process.env.AUTO_BACKEND ?? 'playwright',
      role: process.env.AUTO_ROLE ?? 'admin',
      browser: process.env.AUTO_BROWSER ?? 'chrome',
      headless: process.env.AUTO_HEADLESS === 'true',
    },
  },
  e2e: {
    paths: ['../../features/e2e/**/*.feature'],
    tags: 'not @pending',
    require: ['src/support/**/*.ts', 'src/step-definitions/**/*.ts'],
    requireModule: ['tsx/cjs'],
    format: ['progress', 'summary'],
    worldParameters: {
      env: 'halo-dev2',
      backend: process.env.AUTO_BACKEND ?? 'playwright',
      role: process.env.AUTO_ROLE ?? 'admin',
      browser: process.env.AUTO_BROWSER ?? 'chrome',
      headless: process.env.AUTO_HEADLESS === 'true',
    },
  },
  validation: {
    paths: ['../../features/validation/step1-personal-information-field-validations.feature', '../../features/validation/step2-expertise-field-validations.feature'],
    require: ['src/support/**/*.ts', 'src/step-definitions/**/*.ts'],
    requireModule: ['tsx/cjs'],
    format: ['progress', 'summary'],
    tags: 'not @pending',
    worldParameters: {
      env: 'halo-dev2',
      backend: process.env.AUTO_BACKEND ?? 'playwright',
      role: process.env.AUTO_ROLE ?? 'admin',
      browser: process.env.AUTO_BROWSER ?? 'chrome',
      headless: process.env.AUTO_HEADLESS === 'true',
    },
  },
};

// Scenarios marked @pending (known defects or unconfirmed behaviour), run on purpose with: npm run test:e2e:pending
module.exports['e2e-pending'] = { ...module.exports.e2e, tags: '@pending' };
