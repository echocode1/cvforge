import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';
import type { ChangePasswordInput, DeleteAccountInput, UpdateProfileInput } from '@cvforge/types';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateProfileDto implements UpdateProfileInput {
  @Transform(trim) @IsString() @MaxLength(80) name: string;
}

export class ChangePasswordDto implements ChangePasswordInput {
  @IsString() @MaxLength(72) currentPassword: string;
  @IsString() @MinLength(8) @MaxLength(72) newPassword: string;
}

export class DeleteAccountDto implements DeleteAccountInput {
  @IsString() @MaxLength(72) password: string;
}
