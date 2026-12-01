import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

const DEFAULT_FROM = 'CVForge <no-reply@localhost>';

/**
 * Sends transactional email over SMTP. Configure SMTP_HOST, SMTP_PORT, SMTP_USER,
 * SMTP_PASS, and MAIL_FROM for the account that will send reset links.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly config: ConfigService) {}

  async send(message: MailMessage): Promise<void> {
    const host = this.config.get<string>('SMTP_HOST');
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');

    if (!host) {
      if (process.env.NODE_ENV === 'production') {
        this.logger.warn('No SMTP server configured (set SMTP_HOST). Email not sent.');
        return;
      }
      this.logger.log(`[dev mail] to=${message.to} subject="${message.subject}"\n${message.text}`);
      return;
    }

    if ((user && !pass) || (!user && pass)) {
      throw new Error('SMTP_USER and SMTP_PASS must either both be set or both be empty');
    }

    const port = Number(this.config.get<string>('SMTP_PORT') || 587);
    if (!Number.isInteger(port) || port <= 0)
      throw new Error('SMTP_PORT must be a positive integer');
    const secureSetting = this.config.get<boolean | string>('SMTP_SECURE');

    const transport = nodemailer.createTransport({
      host,
      port,
      secure: secureSetting === true || secureSetting === 'true',
      ...(user && pass ? { auth: { user, pass } } : {}),
    });

    await transport.sendMail({
      from: this.config.get<string>('MAIL_FROM') || DEFAULT_FROM,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
    });
  }
}
