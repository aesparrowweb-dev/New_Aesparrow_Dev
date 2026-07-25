import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { AuditService } from '../audit/audit.service';
import { PasswordService } from './password.service';
import { TokenService, IssuedTokens } from './token.service';
import { CaptchaService } from '../../common/security/captcha.service';
import { LoginDto } from './dto/login.dto';
import { LoginThrottleService } from './login-throttle.service';
import { MfaService } from './mfa.service';

export interface AuthContext {
  ip?: string | null;
  userAgent?: string | null;
}

export interface AuthResult {
  tokens: IssuedTokens;
  user: { id: string; email: string; roles: string[]; permissions: string[] };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly users: UsersService,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
    private readonly audit: AuditService,
    private readonly captcha: CaptchaService,
    private readonly throttle: LoginThrottleService,
    private readonly mfa: MfaService,
  ) {}

  async login(dto: LoginDto, ctx: AuthContext): Promise<AuthResult> {
    const ip = ctx.ip ?? 'unknown';

    // 1) Brute-force / credential-stuffing lockout (per email + per IP).
    const lock = await this.throttle.peek(dto.email, ip);
    if (lock.locked) {
      await this.audit.record({
        action: 'auth.login.locked',
        entity: 'User',
        entityId: dto.email,
        ip: ctx.ip,
        userAgent: ctx.userAgent,
      });
      const mins = Math.ceil(lock.retryAfterSeconds / 60);
      throw new HttpException(
        `Too many failed attempts. Please try again in ${mins} minute(s).`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // 2) Bot protection: reCAPTCHA v3 (invisible) with an optional v2 (checkbox)
    //    fallback. No custom bypass — a failed check is never waved through.
    const captchaOk = dto.captchaV2Token
      ? await this.captcha.verifyV2(dto.captchaV2Token)
      : await this.captcha.verify(dto.captchaToken, 'login');
    if (!captchaOk) {
      await this.audit.record({
        action: 'auth.login.captcha_failed',
        entity: 'User',
        entityId: dto.email,
        ip: ctx.ip,
        userAgent: ctx.userAgent,
      });
      // If a v2 fallback is configured and the client hasn't solved it yet, ask
      // for it explicitly (the frontend renders the checkbox challenge).
      if (this.captcha.v2Enabled && !dto.captchaV2Token) {
        throw new BadRequestException({
          error: 'CAPTCHA_CHALLENGE',
          message: 'Please complete the verification challenge to continue.',
        });
      }
      throw new BadRequestException('Captcha verification failed. Please try again.');
    }

    const user = await this.users.findByEmail(dto.email);

    // 3) Generic, enumeration-safe failure path with constant-ish timing.
    if (!user || !user.isActive) {
      await this.fakeVerify();
      const st = await this.throttle.recordFailure(dto.email, ip);
      await this.throttle.sleep(
        this.throttle.progressiveDelayMs(Math.max(st.failuresEmail, st.failuresIp)),
      );
      await this.audit.record({
        action: 'auth.login.failed',
        entity: 'User',
        entityId: dto.email,
        ip: ctx.ip,
        userAgent: ctx.userAgent,
      });
      throw new UnauthorizedException('Invalid email or password.');
    }

    const valid = await this.passwords.verify(user.passwordHash, dto.password);
    if (!valid) {
      const st = await this.throttle.recordFailure(dto.email, ip);
      await this.throttle.sleep(
        this.throttle.progressiveDelayMs(Math.max(st.failuresEmail, st.failuresIp)),
      );
      await this.audit.record({
        userId: user.id,
        action: st.locked ? 'auth.login.locked' : 'auth.login.failed',
        entity: 'User',
        entityId: user.id,
        ip: ctx.ip,
        userAgent: ctx.userAgent,
      });
      throw new UnauthorizedException('Invalid email or password.');
    }

    // Second factor (TOTP / recovery code) when the account has MFA enabled.
    const u = user as typeof user & { mfaEnabled?: boolean; mfaSecret?: string | null; mfaRecoveryCodes?: string[] };
    if (u.mfaEnabled) {
      const token = dto.mfaToken?.trim();
      if (!token) {
        throw new BadRequestException({ error: 'MFA_REQUIRED', message: 'Enter the 6-digit code from your authenticator app.' });
      }
      const okTotp = u.mfaSecret ? this.mfa.verifyToken(u.mfaSecret, token) : false;
      let okRecovery = false;
      if (!okTotp && u.mfaRecoveryCodes?.length) {
        const h = this.mfa.hashRecoveryCode(token);
        if (u.mfaRecoveryCodes.includes(h)) {
          okRecovery = true;
          await this.users.consumeRecoveryCode(user.id, h);
        }
      }
      if (!okTotp && !okRecovery) {
        await this.audit.record({ userId: user.id, action: 'auth.mfa.failed', entity: 'User', entityId: user.id, ip: ctx.ip, userAgent: ctx.userAgent });
        throw new UnauthorizedException('Invalid authenticator code.');
      }
    }

    // Success: clear the brute-force counters for this identity.
    await this.throttle.reset(dto.email, ip);

    const access = this.users.resolveAccess(user);
    const tokens = await this.tokens.issueTokens(
      { id: user.id, email: user.email },
      access,
      ctx,
    );

    await this.users.recordLogin(user.id);
    await this.audit.record({
      userId: user.id,
      action: 'auth.login.success',
      entity: 'User',
      entityId: user.id,
      ip: ctx.ip,
      userAgent: ctx.userAgent,
    });

    return {
      tokens,
      user: { id: user.id, email: user.email, ...access },
    };
  }

  async refresh(presentedToken: string | undefined, ctx: AuthContext): Promise<AuthResult> {
    if (!presentedToken) throw new UnauthorizedException('Missing refresh token');

    const { userId } = await this.tokens.consumeRefreshToken(presentedToken);
    const user = await this.users.findById(userId);
    if (!user || !user.isActive) throw new UnauthorizedException('Account is not active');

    const access = this.users.resolveAccess(user);
    const tokens = await this.tokens.issueTokens(
      { id: user.id, email: user.email },
      access,
      ctx,
    );

    return {
      tokens,
      user: { id: user.id, email: user.email, ...access },
    };
  }

  async logout(presentedToken: string | undefined, userId?: string, ctx?: AuthContext): Promise<void> {
    if (presentedToken) await this.tokens.revoke(presentedToken);
    if (userId) {
      await this.audit.record({
        userId,
        action: 'auth.logout',
        entity: 'User',
        entityId: userId,
        ip: ctx?.ip,
        userAgent: ctx?.userAgent,
      });
    }
  }

  /** Constant-ish work to blunt user-enumeration timing attacks on bad emails. */
  // ── MFA management (authenticated user) ─────────────────────────────────
  async mfaSetup(userId: string, email: string): Promise<{ secret: string; otpauthUri: string }> {
    const secret = this.mfa.generateSecret();
    await this.users.setMfaSecret(userId, secret);
    return { secret, otpauthUri: this.mfa.otpauthUri(secret, email) };
  }

  async mfaEnable(userId: string, token: string): Promise<{ recoveryCodes: string[] }> {
    const u = await this.users.findById(userId);
    const secret = (u as { mfaSecret?: string | null } | null)?.mfaSecret;
    if (!secret || !this.mfa.verifyToken(secret, token)) {
      throw new BadRequestException('Invalid code. Scan the QR again and retry.');
    }
    const recoveryCodes = this.mfa.generateRecoveryCodes();
    await this.users.enableMfa(userId, recoveryCodes.map((c) => this.mfa.hashRecoveryCode(c)));
    await this.audit.record({ userId, action: 'auth.mfa.enabled', entity: 'User', entityId: userId });
    return { recoveryCodes };
  }

  async mfaDisable(userId: string, token: string): Promise<void> {
    const u = await this.users.findById(userId);
    const uu = u as { mfaEnabled?: boolean; mfaSecret?: string | null } | null;
    if (uu?.mfaEnabled && uu.mfaSecret && !this.mfa.verifyToken(uu.mfaSecret, token)) {
      throw new BadRequestException('Invalid code — cannot disable MFA.');
    }
    await this.users.disableMfa(userId);
    await this.audit.record({ userId, action: 'auth.mfa.disabled', entity: 'User', entityId: userId });
  }

  private async fakeVerify(): Promise<void> {
    await this.passwords.verify(
      '$argon2id$v=19$m=19456,t=2,p=1$c29tZXNhbHRzb21lc2FsdA$2v7l6Hh7m0iJ8wT6m1Qe6sQp3m9z6Yyq5pQ9Xn2Zk2A',
      'invalid',
    );
  }
}
