import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Locale, UserRole } from '../../../generated/prisma/client.js';

export const REGISTRABLE_ROLES = [UserRole.BIDDER, UserRole.SELLER] as const;

export type RegistrableRole = (typeof REGISTRABLE_ROLES)[number];

export class RegisterDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(254)
  email: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(3)
  @MaxLength(32)
  @Matches(/^[a-zA-Z0-9_]+$/)
  username: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;

  @IsOptional()
  @IsIn([...REGISTRABLE_ROLES])
  role?: RegistrableRole;

  @IsOptional()
  @IsIn(Object.values(Locale))
  locale?: Locale;
}
