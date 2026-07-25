import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

/**
 * Transactional email via SMTP (Mailpit in dev, any SMTP in prod). Entirely
 * fail-soft: if SMTP is not configured, or sending fails, the calling flow
 * (lead/application submission) is never interrupted — the failure is logged.
 */
@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly config: ConfigService) {}

  onModuleInit(): void {
    const host = this.config.get<string>('SMTP_HOST');
    if (!host) {
      this.logger.log('SMTP not configured — email notifications disabled.');
      return;
    }
    const port = this.config.get<number>('SMTP_PORT') ?? 1025;
    const secure = this.config.get<boolean>('SMTP_SECURE') ?? port === 465;
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');
    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure, // true for 465 (SSL); false for 587 (STARTTLS)
      ...(user && pass ? { auth: { user, pass } } : { ignoreTLS: true }),
      ...(!secure && user ? { requireTLS: true } : {}),
    });
    this.logger.log(`SMTP configured: ${host}:${port} (secure=${secure}, auth=${Boolean(user)})`);
  }

  get notifyTo(): string | undefined {
    return this.config.get<string>('MAIL_NOTIFY_TO');
  }

  async send(to: string, subject: string, text: string): Promise<void> {
    if (!this.transporter) return;
    try {
      await this.transporter.sendMail({
        from: this.config.get<string>('SMTP_FROM'),
        to,
        subject,
        text,
      });
    } catch (err) {
      this.logger.warn(`Email send failed (${subject}): ${(err as Error).message}`);
    }
  }

  async notifyNewLead(lead: { name: string; email: string; subject?: string | null; message: string }): Promise<void> {
    if (!this.notifyTo) return;
    await this.send(
      this.notifyTo,
      `New contact lead: ${lead.subject ?? lead.name}`,
      `Name: ${lead.name}\nEmail: ${lead.email}\nSubject: ${lead.subject ?? '-'}\n\n${lead.message}`,
    );
  }

  async notifyNewApplication(app: { name: string; email: string; jobTitle: string }): Promise<void> {
    if (!this.notifyTo) return;
    await this.send(
      this.notifyTo,
      `New job application: ${app.jobTitle}`,
      `Applicant: ${app.name}\nEmail: ${app.email}\nRole: ${app.jobTitle}`,
    );
  }
}
