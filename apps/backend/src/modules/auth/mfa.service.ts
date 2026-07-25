import { Injectable } from '@nestjs/common';
import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'crypto';

/**
 * Self-contained TOTP (RFC 6238) MFA — compatible with Google Authenticator,
 * Microsoft Authenticator, Authy, and 1Password. No external dependency: built
 * on Node's crypto. The frontend renders the QR from the returned otpauth URI.
 */
@Injectable()
export class MfaService {
  private static readonly B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  private static readonly STEP = 30; // seconds
  private static readonly DIGITS = 6;
  private static readonly WINDOW = 1; // ±1 step tolerance for clock drift

  /** Generate a new base32 TOTP secret (160-bit). */
  generateSecret(): string {
    const buf = randomBytes(20);
    let bits = '';
    for (const b of buf) bits += b.toString(2).padStart(8, '0');
    let out = '';
    for (let i = 0; i + 5 <= bits.length; i += 5) out += MfaService.B32[parseInt(bits.slice(i, i + 5), 2)];
    return out;
  }

  /** otpauth:// URI for QR provisioning. */
  otpauthUri(secret: string, account: string, issuer = 'Aesparrow'): string {
    const label = encodeURIComponent(`${issuer}:${account}`);
    const params = new URLSearchParams({ secret, issuer, algorithm: 'SHA1', digits: String(MfaService.DIGITS), period: String(MfaService.STEP) });
    return `otpauth://totp/${label}?${params.toString()}`;
  }

  private base32Decode(s: string): Buffer {
    const clean = s.replace(/=+$/, '').toUpperCase().replace(/\s/g, '');
    let bits = '';
    for (const c of clean) {
      const idx = MfaService.B32.indexOf(c);
      if (idx < 0) continue;
      bits += idx.toString(2).padStart(5, '0');
    }
    const bytes: number[] = [];
    for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
    return Buffer.from(bytes);
  }

  private hotp(secret: Buffer, counter: number): string {
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64BE(BigInt(counter));
    const hmac = createHmac('sha1', secret).update(buf).digest();
    const offset = hmac[hmac.length - 1] & 0xf;
    const code = ((hmac[offset] & 0x7f) << 24) | (hmac[offset + 1] << 16) | (hmac[offset + 2] << 8) | hmac[offset + 3];
    return (code % 10 ** MfaService.DIGITS).toString().padStart(MfaService.DIGITS, '0');
  }

  /** Verify a 6-digit TOTP token against the secret (with drift window). */
  verifyToken(secret: string, token: string): boolean {
    if (!secret || !/^\d{6}$/.test(token.trim())) return false;
    const key = this.base32Decode(secret);
    const counter = Math.floor(Date.now() / 1000 / MfaService.STEP);
    for (let w = -MfaService.WINDOW; w <= MfaService.WINDOW; w++) {
      const candidate = this.hotp(key, counter + w);
      const a = Buffer.from(candidate);
      const b = Buffer.from(token.trim());
      if (a.length === b.length && timingSafeEqual(a, b)) return true;
    }
    return false;
  }

  /** Generate N single-use recovery codes (returned once, stored hashed). */
  generateRecoveryCodes(n = 10): string[] {
    const codes: string[] = [];
    for (let i = 0; i < n; i++) {
      const raw = Array.from({ length: 10 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(0, 32)]).join('');
      codes.push(`${raw.slice(0, 5)}-${raw.slice(5)}`);
    }
    return codes;
  }

  /** Hash a recovery code for at-rest storage (SHA-256, single-use). */
  hashRecoveryCode(code: string): string {
    return createHmac('sha256', 'aesparrow-mfa').update(code.trim().toUpperCase()).digest('hex');
  }
}
