import { Logger } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { MailService } from './mail.service';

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

  it('sends through the configured SMTP server', async () => {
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
});
