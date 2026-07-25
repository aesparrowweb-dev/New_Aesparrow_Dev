import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class LoginDto {
  @IsEmail({}, { message: 'A valid email is required' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email!: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(128)
  password!: string;

  /** Google reCAPTCHA v3 token (verified server-side; ignored if reCAPTCHA is unconfigured). */
  @IsOptional()
  @IsString()
  captchaToken?: string;

  /** reCAPTCHA v2 (checkbox) token, sent only when the server has asked the
   *  client to complete the fallback challenge after a low v3 score. */
  @IsOptional()
  @IsString()
  captchaV2Token?: string;

  /** TOTP code (or recovery code) — required when the account has MFA enabled. */
  @IsOptional()
  @IsString()
  mfaToken?: string;
}
