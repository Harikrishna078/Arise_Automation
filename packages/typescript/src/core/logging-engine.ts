import fs from 'fs';
import { logsDir } from '../utils/path-util';

const LOGGER_NAME = 'AutomationTemplate';

function formatTimestamp(date: Date): string {
  const p = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())} ${p(date.getHours())}:${p(date.getMinutes())}:${p(date.getSeconds())},${p(date.getMilliseconds(), 3)}`;
}

function ensureDir(): void {
  if (!fs.existsSync(logsDir())) fs.mkdirSync(logsDir(), { recursive: true });
}

class LoggingEngine {
  private readonly filePath: string;
  private stream: fs.WriteStream;

  constructor() {
    ensureDir();
    const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 15);
    this.filePath = `${logsDir()}/test_execution_${stamp}.log`;
    this.stream = fs.createWriteStream(this.filePath, { flags: 'a' });
  }

  private write(level: string, message: string): void {
    const line = `${formatTimestamp(new Date())} - ${LOGGER_NAME} - ${level} - ${message}`;
    this.stream.write(`${line}\n`);
    if (level !== 'DEBUG') {
      const fn = level === 'ERROR' ? console.error : level === 'WARNING' ? console.warn : console.log;
      fn(line);
    }
  }

  debug(msg: string): void { this.write('DEBUG', msg); }
  info(msg: string): void { this.write('INFO', msg); }
  warning(msg: string): void { this.write('WARNING', msg); }
  error(msg: string): void { this.write('ERROR', msg); }
  close(): void { this.stream.end(); }
  getLogFilePath(): string { return this.filePath; }
}

export const logger = new LoggingEngine();
