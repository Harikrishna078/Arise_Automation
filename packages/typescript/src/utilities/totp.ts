import crypto from 'crypto';

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32Decode(input: string): Buffer {
  let bits = '';
  for (const char of input.replace(/[\s=]/g, '').toUpperCase()) {
    const index = BASE32.indexOf(char);
    if (index < 0) throw new Error(`Invalid character "${char}" in authenticator setup key`);
    bits += index.toString(2).padStart(5, '0');
  }
  const bytes = (bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2));
  return Buffer.from(bytes);
}

/** 6-digit time-based one-time code (RFC 6238, SHA-1, 30 second step) from a base32 setup key. */
export function totpCode(setupKey: string, nowMs: number = Date.now()): string {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(nowMs / 30_000)));
  const hmac = crypto.createHmac('sha1', base32Decode(setupKey)).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const value =
    ((hmac[offset] & 0x7f) << 24) | (hmac[offset + 1] << 16) | (hmac[offset + 2] << 8) | hmac[offset + 3];
  return String(value % 1_000_000).padStart(6, '0');
}

/** Seconds left before the current code changes. */
export function secondsLeftInStep(nowMs: number = Date.now()): number {
  return 30 - (Math.floor(nowMs / 1000) % 30);
}

