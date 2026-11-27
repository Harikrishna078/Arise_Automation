const path = require('path');

function repoRoot() {
  return path.resolve(__dirname, '..', '..', '..', '..');
}

module.exports = {
  repoRoot,
  configDir: () => path.join(repoRoot(), 'config'),
  locatorsDir: () => path.join(repoRoot(), 'resources', 'locators'),
  logsDir: () => path.join(repoRoot(), 'logs'),
  reportsDir: () => path.join(repoRoot(), 'reports'),
  screenshotsDir: () => path.join(repoRoot(), 'screenshots'),
};
