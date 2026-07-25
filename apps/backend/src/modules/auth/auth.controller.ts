import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { AuthService, AuthContext } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { IssuedTokens } from './token.service';

const REFRESH_COOKIE = 'refresh_token';
const ACCESS_COOKIE = 'access_token';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } }) // brute-force protection
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(dto, this.ctx(req));
    this.setAuthCookies(res, result.tokens);
    return { user: result.user, accessToken: result.tokens.accessToken };
  }

  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = this.readCookie(req, REFRESH_COOKIE);
    const result = await this.auth.refresh(token, this.ctx(req));
    this.setAuthCookies(res, result.tokens);
    return { user: result.user, accessToken: result.tokens.accessToken };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @CurrentUser('id') userId: string,
  ) {
    const token = this.readCookie(req, REFRESH_COOKIE);
    await this.auth.logout(token, userId, this.ctx(req));
    this.clearAuthCookies(res);
  }

  @Post('mfa/setup')
  @HttpCode(HttpStatus.OK)
  mfaSetup(@CurrentUser() user: AuthUser) {
    return this.auth.mfaSetup(user.id, user.email);
  }

  @Post('mfa/enable')
  @HttpCode(HttpStatus.OK)
  mfaEnable(@CurrentUser() user: AuthUser, @Body() body: { token: string }) {
    return this.auth.mfaEnable(user.id, body?.token ?? '');
  }

  @Post('mfa/disable')
  @HttpCode(HttpStatus.OK)
  async mfaDisable(@CurrentUser() user: AuthUser, @Body() body: { token: string }) {
    await this.auth.mfaDisable(user.id, body?.token ?? '');
    return { ok: true };
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return user;
  }

  // ── helpers ────────────────────────────────────────────────────────────────

  private ctx(req: Request): AuthContext {
    return {
      ip: req.ip ?? null,
      userAgent: req.headers['user-agent'] ?? null,
    };
  }

  private readCookie(req: Request, name: string): string | undefined {
    const cookies = (req as Request & { cookies?: Record<string, string> }).cookies;
    return cookies?.[name];
  }

  /**
   * On localhost we deliberately OMIT the Domain attribute (host-only cookie):
   * an explicit `Domain=localhost` is handled inconsistently across browsers and
   * is a common cause of "login succeeds but the session cookie is dropped".
   * A real domain (e.g. .aesparrow.com in production) is still honoured.
   */
  private cookieDomain(): string | undefined {
    const domain = this.config.getOrThrow<string>('COOKIE_DOMAIN');
    return !domain || domain === 'localhost' ? undefined : domain;
  }

  private setAuthCookies(res: Response, tokens: IssuedTokens): void {
    const secure = this.config.getOrThrow<boolean>('COOKIE_SECURE');
    const domain = this.cookieDomain();
    const base = {
      httpOnly: true,
      secure,
      sameSite: 'lax' as const,
      ...(domain ? { domain } : {}),
      path: '/',
    };
    res.cookie(ACCESS_COOKIE, tokens.accessToken, {
      ...base,
      maxAge: tokens.accessExpiresIn * 1000,
    });
    res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
      ...base,
      path: '/api/v1/auth', // refresh cookie scoped to the auth routes only
      maxAge: tokens.refreshExpiresIn * 1000,
    });
  }

  private clearAuthCookies(res: Response): void {
    const domain = this.cookieDomain();
    const opts = domain ? { domain } : {};
    res.clearCookie(ACCESS_COOKIE, { ...opts, path: '/' });
    res.clearCookie(REFRESH_COOKIE, { ...opts, path: '/api/v1/auth' });
  }
}
