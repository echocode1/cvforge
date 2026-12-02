import { BadRequestException, Logger } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { createHash } from 'node:crypto';
import type { MailService } from '../mail/mail.service';
import type { PrismaService } from '../prisma/prisma.service';
import { PasswordResetService } from './password-reset.service';

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
const flush = () => new Promise((resolve) => setImmediate(resolve));

interface CreateData {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}
interface DeleteWhere {
  OR?: [{ userId: string }, { expiresAt: { lt: Date } }];
  userId?: string;
}

beforeEach(() => {
  // The service now logs each outcome; keep test output quiet.
  jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
});
afterEach(() => jest.restoreAllMocks());

function setup(settings: Record<string, string> = {}) {
  const prisma = {
    user: { findUnique: jest.fn(), update: jest.fn() },
    passwordResetToken: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn<unknown, [{ data: CreateData }]>((args) => ({ op: 'create', args })),
      deleteMany: jest.fn<unknown, [{ where: DeleteWhere }]>((args) => ({
        op: 'deleteMany',
        args,
      })),
    },
    $transaction: jest.fn(),
  };
  // Array form: values are already built. Callback form: run it against the same mock.
  prisma.$transaction.mockImplementation((arg: unknown) =>
    typeof arg === 'function' ? (arg as (tx: unknown) => unknown)(prisma) : Promise.resolve(arg),
  );
  const mail = { send: jest.fn().mockResolvedValue(undefined) };
  const config = { get: (key: string) => settings[key] };
  const service = new PasswordResetService(
    prisma as unknown as PrismaService,
    mail as unknown as MailService,
    config as unknown as ConfigService,
  );
  return { prisma, mail, service };
}

/** The raw token is only ever in the emailed link, so tests read it from there. */
function emailedToken(mail: { send: jest.Mock }): string {
  const message = mail.send.mock.calls[0]?.[0] as { text: string };
  const match = /reset-password\?token=([\w-]+)/.exec(message.text);
  if (!match?.[1]) throw new Error('No reset link in the email');
  return match[1];
}

describe('PasswordResetService.request', () => {
  it('answers the same for an unknown email and sends nothing', async () => {
    const { prisma, mail, service } = setup();
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.request('nobody@example.com')).resolves.toEqual({ sent: true });
    await flush();
    expect(prisma.passwordResetToken.create).not.toHaveBeenCalled();
    expect(mail.send).not.toHaveBeenCalled();
  });

  it('logs (without the full address) why nothing was sent for an unknown email', async () => {
    const { prisma, service } = setup();
    prisma.user.findUnique.mockResolvedValue(null);
    await service.request('nobody@example.com');
    const line = String(jest.mocked(Logger.prototype.log).mock.calls[0]?.[0]);
    expect(line).toContain('no account');
    expect(line).toContain('n***@example.com');
    expect(line).not.toContain('nobody@example.com');
  });

  it('stores only a hash of the token and emails a link built from APP_URL', async () => {
    const { prisma, mail, service } = setup({ APP_URL: 'https://cvforge.example/' });
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', email: 'a@b.com' });
    prisma.passwordResetToken.findFirst.mockResolvedValue(null);

    await expect(service.request('a@b.com')).resolves.toEqual({ sent: true });
    await flush();

    const token = emailedToken(mail);
    const stored = prisma.passwordResetToken.create.mock.calls[0]?.[0].data as CreateData;
    expect(token.length).toBeGreaterThanOrEqual(40);
    expect(stored.tokenHash).toBe(sha256(token));
    expect(stored.tokenHash).not.toContain(token);
    expect(stored.userId).toBe('u1');
    const lifetime = stored.expiresAt.getTime() - Date.now();
    expect(lifetime).toBeGreaterThan(59 * 60_000);
    expect(lifetime).toBeLessThanOrEqual(60 * 60_000);
    const message = mail.send.mock.calls[0]?.[0] as { to: string; text: string; html: string };
    expect(message.to).toBe('a@b.com');
    expect(message.text).toContain(`https://cvforge.example/reset-password?token=${token}`);
    expect(message.html).toContain(`https://cvforge.example/reset-password?token=${token}`);
  });

  it('replaces earlier links and clears expired ones in the same transaction', async () => {
    const { prisma, service } = setup();
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', email: 'a@b.com' });
    prisma.passwordResetToken.findFirst.mockResolvedValue(null);
    await service.request('a@b.com');
    const where = prisma.passwordResetToken.deleteMany.mock.calls[0]?.[0].where;
    expect(where?.OR?.[0]).toEqual({ userId: 'u1' });
    expect(where?.OR?.[1].expiresAt.lt).toBeInstanceOf(Date);
    const batch = prisma.$transaction.mock.calls[0]?.[0] as { op: string }[];
    expect(batch.map((step) => step.op)).toEqual(['deleteMany', 'create']);
  });

  it('falls back to the first CORS origin when APP_URL is not set', async () => {
    const { prisma, mail, service } = setup({
      CORS_ORIGIN: 'https://site.example, http://localhost:3000',
    });
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', email: 'a@b.com' });
    prisma.passwordResetToken.findFirst.mockResolvedValue(null);
    await service.request('a@b.com');
    await flush();
    const message = mail.send.mock.calls[0]?.[0] as { text: string };
    expect(message.text).toContain('https://site.example/reset-password?token=');
  });

  it('does not email again within a minute of the last request', async () => {
    const { prisma, mail, service } = setup();
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', email: 'a@b.com' });
    prisma.passwordResetToken.findFirst.mockResolvedValue({ createdAt: new Date() });
    await expect(service.request('a@b.com')).resolves.toEqual({ sent: true });
    await flush();
    expect(prisma.passwordResetToken.create).not.toHaveBeenCalled();
    expect(mail.send).not.toHaveBeenCalled();
  });

  it('still answers normally when the email provider fails', async () => {
    const { prisma, mail, service } = setup();
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', email: 'a@b.com' });
    prisma.passwordResetToken.findFirst.mockResolvedValue(null);
    mail.send.mockRejectedValue(new Error('provider down'));
    const logged = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    await expect(service.request('a@b.com')).resolves.toEqual({ sent: true });
    await flush();
    expect(mail.send).toHaveBeenCalledTimes(1);
    expect(logged).toHaveBeenCalledWith(expect.stringContaining('provider down'));
    logged.mockRestore();
  });
});

describe('PasswordResetService.reset', () => {
  const valid = {
    id: 't1',
    userId: 'u1',
    tokenHash: sha256('a-long-enough-token-value-1234'),
    expiresAt: new Date(Date.now() + 60_000),
  };

  it('sets a hashed new password and uses the token up', async () => {
    const { prisma, service } = setup();
    prisma.passwordResetToken.findUnique.mockResolvedValue(valid);
    prisma.passwordResetToken.deleteMany.mockReturnValueOnce({ count: 1 });
    prisma.user.update.mockResolvedValue({});

    await expect(
      service.reset({ token: 'a-long-enough-token-value-1234', password: 'brand new pass' }),
    ).resolves.toEqual({ reset: true });

    expect(prisma.passwordResetToken.findUnique).toHaveBeenCalledWith({
      where: { tokenHash: valid.tokenHash },
    });
    const update = prisma.user.update.mock.calls[0]?.[0];
    expect(update.where).toEqual({ id: 'u1' });
    expect(update.data.passwordHash).not.toBe('brand new pass');
    expect(await bcrypt.compare('brand new pass', update.data.passwordHash)).toBe(true);
    // The claim, then the sweep of any other tokens the user still had.
    expect(prisma.passwordResetToken.deleteMany).toHaveBeenCalledTimes(2);
    expect(prisma.passwordResetToken.deleteMany.mock.calls[1]?.[0]).toEqual({
      where: { userId: 'u1' },
    });
  });

  it('rejects an unknown token without touching any password', async () => {
    const { prisma, service } = setup();
    prisma.passwordResetToken.findUnique.mockResolvedValue(null);
    await expect(
      service.reset({ token: 'x'.repeat(43), password: 'brand new pass' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('rejects an expired token', async () => {
    const { prisma, service } = setup();
    prisma.passwordResetToken.findUnique.mockResolvedValue({
      ...valid,
      expiresAt: new Date(Date.now() - 1000),
    });
    await expect(
      service.reset({ token: 'a-long-enough-token-value-1234', password: 'brand new pass' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('rejects a token that another request used first', async () => {
    const { prisma, service } = setup();
    prisma.passwordResetToken.findUnique.mockResolvedValue(valid);
    prisma.passwordResetToken.deleteMany.mockReturnValueOnce({ count: 0 });
    await expect(
      service.reset({ token: 'a-long-enough-token-value-1234', password: 'brand new pass' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });
});
