import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Locale, NotificationType } from '../../../generated/prisma/client.js';

export class EmailTemplateRouteParamsDto {
  @IsEnum(NotificationType)
  type: NotificationType;

  @IsEnum(Locale)
  locale: Locale;
}

export class SaveEmailTemplateDto {
  @IsString()
  @MinLength(1)
  @MaxLength(180)
  subject: string;

  @IsObject()
  body: Record<string, unknown>;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  ctaLabel?: string | null;
}

export class EmailBrandingDto {
  @IsString()
  @Matches(/^#[\da-f]{6}$/i)
  primaryColor: string;

  @IsString()
  @Matches(/^#[\da-f]{6}$/i)
  buttonColor: string;

  @IsString()
  @MaxLength(300)
  footerTextUk: string;

  @IsString()
  @MaxLength(300)
  footerTextEn: string;
}

export class PreviewEmailTemplateDto extends SaveEmailTemplateDto {
  @IsEnum(NotificationType)
  notificationType: NotificationType;

  @IsEnum(Locale)
  locale: Locale;

  @IsOptional()
  @IsObject()
  branding?: EmailBrandingDto;
}
