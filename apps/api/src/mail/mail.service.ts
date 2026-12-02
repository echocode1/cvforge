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
/** Without limits, a blocked port makes nodemailer wait about two minutes before giving up. */
const CONNECTION_TIMEOUT_MS = 10_000;
const SOCKET_TIMEOUT_MS = 20_000;
/** Error codes that mean "could not reach the server", as opposed to "the server said no". */
const UNREACHABLE = new Set([
  'ETIMEDOUT',
  'ECONNECTION',
  'ECONNREFUSED',
  'ESOCKET',
  'ENETUNREACH',
  'EHOSTUNREACH',
]);

/** `john.doe@gmail.com` becomes `j***@gmail.com`, so logs help without exposing addresses. */
export function maskEmail(address: string): string {
  const at = address.lastIndexOf('@');
  return at <= 0 ? '***' : `${address.slice(0, 1)}***${address.slice(at)}`;
}

/**
 * Sends transactional email over SMTP. Configure SMTP_HOST, SMTP_PORT, SMTP_USER,
 * SMTP_PASS, and MAIL_FROM for the account that will send reset links.
 *
 * Note: Render's free plan blocks outbound SMTP on ports 25, 465 and 587. There, use a provider
 * that also accepts port 2525 (for example Brevo's smtp-relay.brevo.com).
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
      connectionTimeout: CONNECTION_TIMEOUT_MS,
      greetingTimeout: CONNECTION_TIMEOUT_MS,
      socketTimeout: SOCKET_TIMEOUT_MS,
      ...(user && pass ? { auth: { user, pass } } : {}),
    });

    try {
      const info = await transport.sendMail({
        from: this.config.get<string>('MAIL_FROM') || DEFAULT_FROM,
        to: message.to,
        subject: message.subject,
        html: message.html,
        text: message.text,
      });
      if (info?.rejected?.length)
        throw new Error(
          `The SMTP server refused the recipient: ${info.response ?? 'no reason given'}`,
        );
      // Proof of hand-off: this is the SMTP server's own reply to our message.
      this.logger.log(
        `Email to ${maskEmail(message.to)} accepted by ${host}:${port} (${info?.response ?? 'no reply text'})`,
      );
    } catch (error) {
      throw this.explain(error, host, port);
    }
  }

  /** Turns a bare "timeout" into a message that points at the usual cause. */
  private explain(error: unknown, host: string, port: number): unknown {
    const code = (error as { code?: unknown } | null)?.code;
    if (typeof code !== 'string' || !UNREACHABLE.has(code)) return error;
    const reason = error instanceof Error ? error.message : String(error);
    return new Error(
      `Could not reach the SMTP server ${host}:${port} (${code}). Your host probably blocks ` +
        `outbound SMTP on this port: Render's free plan blocks 25, 465 and 587. Use a provider ` +
        `that accepts port 2525 (Brevo does) or a paid instance. Original error: ${reason}`,
    );
  }
}
