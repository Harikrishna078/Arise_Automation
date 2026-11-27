const fs = require('fs');
const { chromium } = require('playwright');
const { logsDir } = require('../utils/path-util');

const LOGGER_NAME = 'AutomationTemplate';

function ts() {
  const d = new Date();
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())},${p(d.getMilliseconds(), 3)}`;
}

class LoggingEngine {
  constructor() {
    if (!fs.existsSync(logsDir())) fs.mkdirSync(logsDir(), { recursive: true });
    this.filePath = `${logsDir()}/test_execution_${Date.now()}.log`;
    this.stream = fs.createWriteStream(this.filePath, { flags: 'a' });
  }
  write(level, msg) {
    const line = `${ts()} - ${LOGGER_NAME} - ${level} - ${msg}`;
    this.stream.write(`${line}\n`);
    if (level !== 'DEBUG') console.log(line);
  }
  info(m) { this.write('INFO', m); }
  close() { this.stream.end(); }
}

const logger = new LoggingEngine();
module.exports = { logger };
