import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { MailService, maskEmail } from '../mail/mail.service';
import { passwordResetEmail } from '../mail/mail.templates';
import { PrismaService } from '../prisma/prisma.service';
import type { ResetPasswordDto } from './dto/password-reset.dto';

const BCRYPT_ROUNDS = 10;
const TOKEN_TTL_MINUTES = 60;
/** One email per account per minute, so the form cannot be used to flood an inbox. */
const RESEND_COOLDOWN_MS = 60_000;
export const INVALID_LINK_MESSAGE = 'This reset link is invalid or has expired. Request a new one.';

/** Only a hash of the token is stored, so a leaked database cannot be used to reset passwords. */
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class PasswordResetService {
  private readonly logger = new Logger(PasswordResetService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Always answers the same way, whether or not the email has an account, so the form cannot be
   * used to find out who is registered. The email itself is sent in the background for the same
   * reason: the response time must not depend on whether an account exists.
   */
  async request(email: string): Promise<{ sent: true }> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Server log only. The response to the browser stays identical.
      this.logger.log(
        `Password reset requested for ${maskEmail(email)}: no account, nothing sent.`,
      );
      return { sent: true };
    }

    const latest = await this.prisma.passwordResetToken.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });
    if (latest && Date.now() - latest.createdAt.getTime() < RESEND_COOLDOWN_MS) {
      this.logger.log(
        `Password reset requested for ${maskEmail(email)}: a link was sent less than a minute ago, nothing sent.`,
      );
      return { sent: true };
    }

    const token = randomBytes(32).toString('base64url');
    const now = new Date();
    await this.prisma.$transaction([
      // A new request replaces the old link, and expired tokens are cleared as a side effect.
      this.prisma.passwordResetToken.deleteMany({
        where: { OR: [{ userId: user.id }, { expiresAt: { lt: now } }] },
      }),
      this.prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt: new Date(now.getTime() + TOKEN_TTL_MINUTES * 60_000),
        },
      }),
    ]);

    const link = `${this.webUrl()}/reset-password?token=${token}`;
    this.logger.log(`Password reset link created for ${maskEmail(user.email)}, sending email.`);
    void this.mail
      .send({ to: user.email, ...passwordResetEmail({ link, validForMinutes: TOKEN_TTL_MINUTES }) })
      .catch((error: unknown) =>
        this.logger.error(
          `Password reset email failed: ${error instanceof Error ? error.message : String(error)}`,
        ),
      );
    return { sent: true };
  }

  async reset(dto: ResetPasswordDto): Promise<{ reset: true }> {
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: hashToken(dto.token) },
    });
    if (!record || record.expiresAt.getTime() <= Date.now())
      throw new BadRequestException(INVALID_LINK_MESSAGE);

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    await this.prisma.$transaction(async (tx) => {
      // Deleting the token is the claim: of two simultaneous requests only one sees count 1.
      const claimed = await tx.passwordResetToken.deleteMany({
        where: { id: record.id, expiresAt: { gt: new Date() } },
      });
      if (claimed.count !== 1) throw new BadRequestException(INVALID_LINK_MESSAGE);
      await tx.user.update({ where: { id: record.userId }, data: { passwordHash } });
      await tx.passwordResetToken.deleteMany({ where: { userId: record.userId } });
    });
    return { reset: true };
  }

  /** Where reset links point: APP_URL, else the first CORS origin (your website). */
  private webUrl(): string {
    const explicit = this.config.get<string>('APP_URL')?.trim();
    const firstOrigin = (this.config.get<string>('CORS_ORIGIN') ?? '').split(',')[0]?.trim();
    return (explicit || firstOrigin || 'http://localhost:3000').replace(/\/+$/, '');
  }
}
