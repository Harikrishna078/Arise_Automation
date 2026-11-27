import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';
import fs from 'fs';

/**
 * Reads one-time codes from the test mailbox over IMAP.
 * Settings come from .env (never hardcoded): AUTO_MAIL_USER, AUTO_MAIL_APP_PASSWORD,
 * optional AUTO_MAIL_HOST (default imap.gmail.com) and AUTO_MAIL_PORT (default 993).
 *
 * AUTO_OTP_SOURCE=file is a fallback for runs without a mailbox: a person (or a script) writes the
 * latest code into the file named by AUTO_OTP_FILE and the run picks it up.
 */

const POLL_MS = 3000;
const CLOCK_SKEW_MS = 60_000;

interface MailSettings {
  host: string;
  port: number;
  user: string;
  password: string;
}

function mailSettings(): MailSettings {
  const user = process.env.AUTO_MAIL_USER ?? '';
  const password = process.env.AUTO_MAIL_APP_PASSWORD ?? '';
  if (!user || !password) {
    throw new Error(
      'Email codes need AUTO_MAIL_USER and AUTO_MAIL_APP_PASSWORD in .env (see .env.example), ' +
        'or set AUTO_OTP_SOURCE=file with AUTO_OTP_FILE.',
    );
  }
  return {
    host: process.env.AUTO_MAIL_HOST ?? 'imap.gmail.com',
    port: Number(process.env.AUTO_MAIL_PORT ?? 993),
    user,
    password,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function codePattern(digits: number): RegExp {
  return new RegExp(`(?<!\\d)(\\d{${digits}})(?!\\d)`);
}

function newImapClient(): ImapFlow {
  const settings = mailSettings();
  return new ImapFlow({
    host: settings.host,
    port: settings.port,
    secure: true,
    auth: { user: settings.user, pass: settings.password },
    logger: false,
  });
}

/**
 * The id of the newest message in the inbox right now. Take it just BEFORE requesting a code and pass it to
 * waitForEmailCode: with one shared test address the inbox holds codes from earlier runs, and only mail that
 * arrives after this marker can be the code that was just requested.
 */
export async function latestMailUid(): Promise<number> {
  if ((process.env.AUTO_OTP_SOURCE ?? 'imap').toLowerCase() === 'file') return 0;
  const client = newImapClient();
  await client.connect();
  try {
    const lock = await client.getMailboxLock('INBOX');
    try {
      const mailbox = client.mailbox;
      return mailbox && typeof mailbox === 'object' && 'uidNext' in mailbox ? Math.max(0, Number(mailbox.uidNext) - 1) : 0;
    } finally {
      lock.release();
    }
  } finally {
    await client.logout().catch(() => undefined);
  }
}

async function findCodeInMailbox(
  toAddress: string,
  since: Date,
  digits: number,
  afterUid?: number,
): Promise<string | undefined> {
  const client = newImapClient();
  await client.connect();
  try {
    const lock = await client.getMailboxLock('INBOX');
    try {
      const day = new Date(since.getTime() - 24 * 60 * 60 * 1000);
      const found = await client.search({ since: day, to: toAddress }, { uid: true });
      const uids = (Array.isArray(found) ? found : []).filter((uid) => afterUid === undefined || uid > afterUid);
      if (uids.length === 0) return undefined;

      const candidates: { date: number; source: Buffer }[] = [];
      for await (const message of client.fetch(uids, { internalDate: true, source: true }, { uid: true })) {
        const received = message.internalDate ? new Date(message.internalDate).getTime() : 0;
        // With a marker, "newer than the marker" is exact. Without one, fall back to the time window.
        const isNew = afterUid !== undefined || received >= since.getTime() - CLOCK_SKEW_MS;
        if (isNew && message.source) {
          candidates.push({ date: received, source: message.source });
        }
      }
      candidates.sort((a, b) => b.date - a.date);

      for (const candidate of candidates) {
        const parsed = await simpleParser(candidate.source);
        const text = `${parsed.subject ?? ''}\n${parsed.text ?? ''}`;
        const match = text.match(codePattern(digits));
        if (match) return match[1];
      }
      return undefined;
    } finally {
      lock.release();
    }
  } finally {
    await client.logout().catch(() => undefined);
  }
}

async function findCodeInFile(since: Date, digits: number): Promise<string | undefined> {
  const file = process.env.AUTO_OTP_FILE;
  if (!file) throw new Error('AUTO_OTP_SOURCE=file needs AUTO_OTP_FILE in .env');
  if (!fs.existsSync(file)) return undefined;
  const modified = fs.statSync(file).mtimeMs;
  if (modified < since.getTime() - CLOCK_SKEW_MS) return undefined;
  const match = fs.readFileSync(file, 'utf8').match(codePattern(digits));
  if (!match) return undefined;
  fs.unlinkSync(file);
  return match[1];
}

/** Wait for the newest N-digit code sent to `toAddress` after `since`. */
export async function waitForEmailCode(
  toAddress: string,
  since: Date,
  options: { digits?: number; timeoutMs?: number; afterUid?: number } = {},
): Promise<string> {
  const digits = options.digits ?? 8;
  const timeoutMs = options.timeoutMs ?? 180_000;
  const useFile = (process.env.AUTO_OTP_SOURCE ?? 'imap').toLowerCase() === 'file';
  const deadline = Date.now() + timeoutMs;
  let lastError = '';
  if (useFile) {
    console.error(`[otp] Waiting for the ${digits}-digit code sent to ${toAddress}; write it to ${process.env.AUTO_OTP_FILE}`);
  }

  while (Date.now() < deadline) {
    try {
      const code = useFile
        ? await findCodeInFile(since, digits)
        : await findCodeInMailbox(toAddress, since, digits, options.afterUid);
      if (code) return code;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      if (/AUTO_MAIL_|AUTO_OTP_/.test(lastError)) throw error;
    }
    await sleep(POLL_MS);
  }
  throw new Error(
    `No ${digits}-digit code reached ${toAddress} within ${Math.round(timeoutMs / 1000)}s` +
      (lastError ? ` (last mailbox error: ${lastError})` : ''),
  );
}
