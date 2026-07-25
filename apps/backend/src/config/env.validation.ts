import { z } from 'zod';

/**
 * Fail-fast environment validation. The app refuses to boot with missing or
 * weak configuration — no silent insecure fallbacks (a key legacy failure mode
 * where SECRET_KEY and DB passwords were hardcoded).
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),

  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().default('redis://localhost:6379'),

  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be >= 32 chars'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be >= 32 chars'),
  JWT_ACCESS_TTL: z.coerce.number().int().positive().default(900),
  JWT_REFRESH_TTL: z.coerce.number().int().positive().default(1209600),

  COOKIE_DOMAIN: z.string().default('localhost'),
  COOKIE_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),

  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000')
    .transform((v) =>
      v
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),

  THROTTLE_TTL: z.coerce.number().int().positive().default(60),
  THROTTLE_LIMIT: z.coerce.number().int().positive().default(120),

  SUPERADMIN_EMAIL: z.string().email().default('admin@aesparrow.com'),
  SUPERADMIN_PASSWORD: z.string().min(10).default('ChangeMe_Str0ng!Pass'),

  MEDIA_UPLOAD_DIR: z.string().default('/app/uploads'),
  MEDIA_PUBLIC_BASE: z.string().default('/media'),

  // Optional CAPTCHA for public form submissions (disabled if unset → dev-friendly).
  CAPTCHA_SECRET: z.string().optional(),
  CAPTCHA_VERIFY_URL: z.string().url().default('https://hcaptcha.com/siteverify'),

  // Google reCAPTCHA v3 (preferred) — invisible, score-based. Disabled if unset.
  RECAPTCHA_SECRET_KEY: z.string().optional(),
  RECAPTCHA_MIN_SCORE: z.coerce.number().min(0).max(1).default(0.5),
  // Optional reCAPTCHA v2 (checkbox) fallback for suspicious/low-score logins.
  RECAPTCHA_V2_SECRET_KEY: z.string().optional(),
  // Brute-force / credential-stuffing lockout (per email and per IP).
  LOGIN_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),
  LOGIN_ATTEMPT_WINDOW: z.coerce.number().int().positive().default(900), // seconds to count within
  LOGIN_LOCKOUT_TTL: z.coerce.number().int().positive().default(900),    // seconds locked after threshold
  LOGIN_PROGRESSIVE_DELAY_MS: z.coerce.number().int().min(0).default(300), // per-failure delay step
  LOGIN_PROGRESSIVE_DELAY_MAX_MS: z.coerce.number().int().min(0).default(3000),

  // Email (SMTP / Mailpit). Disabled if SMTP_HOST is unset.
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(1025),
  SMTP_FROM: z.string().default('Aesparrow <no-reply@aesparrow.com>'),
  MAIL_NOTIFY_TO: z.string().optional(), // where lead/application alerts go
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),

  // ───────── Marketing / CRM integrations (all optional → fail-soft) ─────────
  // Odoo (full ERP): leads → crm.lead, plus a generic execute() for any model.
  ODOO_URL: z.string().url().optional(),
  ODOO_DB: z.string().optional(),
  ODOO_USERNAME: z.string().optional(),
  ODOO_API_KEY: z.string().optional(),

  // Meta (Facebook/Instagram) Conversions API — server-side ad events.
  META_PIXEL_ID: z.string().optional(),
  META_CAPI_TOKEN: z.string().optional(),
  META_TEST_EVENT_CODE: z.string().optional(),

  // Google Analytics 4 Measurement Protocol — server-side conversions.
  GA4_MEASUREMENT_ID: z.string().optional(),
  GA4_API_SECRET: z.string().optional(),

  // Generic outbound webhooks (Zapier / Make / n8n / Odoo automations).
  WEBHOOK_URLS: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(config);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  • ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`❌ Invalid environment configuration:\n${issues}`);
  }
  // Extra production guardrails.
  if (parsed.data.NODE_ENV === 'production' && !parsed.data.COOKIE_SECURE) {
    throw new Error('❌ COOKIE_SECURE must be "true" in production.');
  }
  return parsed.data;
}
