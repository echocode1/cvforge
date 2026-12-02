import { Logger } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { MailService, maskEmail } from './mail.service';

jest.mock('nodemailer', () => ({ createTransport: jest.fn() }));

const message = { to: 'a@b.com', subject: 'Hello', html: '<p>Hi</p>', text: 'Hi' };

function mailer(settings: Record<string, string>) {
  return new MailService({ get: (key: string) => settings[key] } as unknown as ConfigService);
}

describe('MailService', () => {
  const createTransport = nodemailer.createTransport as jest.MockedFunction<
    typeof nodemailer.createTransport
  >;
  const sendMail = jest.fn();

  beforeEach(() => {
    createTransport.mockReset();
    sendMail.mockReset();
    createTransport.mockReturnValue({ sendMail } as unknown as nodemailer.Transporter);
  });

  it('sends through the configured SMTP server, with connection time limits', async () => {
    await mailer({
      SMTP_HOST: 'smtp.example.com',
      SMTP_PORT: '465',
      SMTP_SECURE: 'true',
      SMTP_USER: 'mailer@example.com',
      SMTP_PASS: 'secret',
      MAIL_FROM: 'CVForge <mailer@example.com>',
    }).send(message);

    expect(createTransport).toHaveBeenCalledWith({
      host: 'smtp.example.com',
      port: 465,
      secure: true,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      auth: { user: 'mailer@example.com', pass: 'secret' },
    });
    expect(sendMail).toHaveBeenCalledWith({
      from: 'CVForge <mailer@example.com>',
      to: 'a@b.com',
      subject: 'Hello',
      html: '<p>Hi</p>',
      text: 'Hi',
    });
  });

  it('logs the server reply as proof the email was accepted, with the address masked', async () => {
    const logged = jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    sendMail.mockResolvedValue({ accepted: ['a@b.com'], rejected: [], response: '250 OK queued' });
    await mailer({ SMTP_HOST: 'smtp.example.com', SMTP_PORT: '2525' }).send(message);
    const line = String(logged.mock.calls[0]?.[0]);
    expect(line).toContain('a***@b.com');
    expect(line).toContain('smtp.example.com:2525');
    expect(line).toContain('250 OK queued');
    expect(line).not.toContain('a@b.com');
    logged.mockRestore();
  });

  it('fails when the server refuses the recipient', async () => {
    sendMail.mockResolvedValue({ accepted: [], rejected: ['a@b.com'], response: '550 no' });
    await expect(mailer({ SMTP_HOST: 'smtp.example.com' }).send(message)).rejects.toThrow(
      'refused the recipient: 550 no',
    );
  });

  it('prints the message in development when SMTP is not configured', async () => {
    const logged = jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    await mailer({}).send(message);
    expect(createTransport).not.toHaveBeenCalled();
    expect(logged).toHaveBeenCalledWith(expect.stringContaining('[dev mail] to=a@b.com'));
    logged.mockRestore();
  });

  it('requires SMTP username and password together', async () => {
    await expect(
      mailer({ SMTP_HOST: 'smtp.example.com', SMTP_USER: 'mailer@example.com' }).send(message),
    ).rejects.toThrow('SMTP_USER and SMTP_PASS must either both be set or both be empty');
  });

  it('explains a blocked port instead of a bare timeout', async () => {
    sendMail.mockRejectedValue(
      Object.assign(new Error('Connection timeout'), { code: 'ETIMEDOUT' }),
    );
    const error = await mailer({ SMTP_HOST: 'smtp.gmail.com', SMTP_PORT: '587' })
      .send(message)
      .then(
        () => new Error('expected send() to reject'),
        (e: unknown) => e as Error,
      );
    expect(error.message).toContain('smtp.gmail.com:587 (ETIMEDOUT)');
    expect(error.message).toContain('2525');
    expect(error.message).toContain('Connection timeout');
  });

  it('passes other SMTP errors through unchanged', async () => {
    const rejected = Object.assign(new Error('Invalid login'), { code: 'EAUTH' });
    sendMail.mockRejectedValue(rejected);
    await expect(mailer({ SMTP_HOST: 'smtp.example.com' }).send(message)).rejects.toBe(rejected);
  });
});

describe('maskEmail', () => {
  it('keeps the first letter and the domain only', () => {
    expect(maskEmail('john.doe@gmail.com')).toBe('j***@gmail.com');
    expect(maskEmail('weird')).toBe('***');
  });
});
