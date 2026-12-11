import { IsIn } from 'class-validator';
import { Locale } from '../../../generated/prisma/client.js';

export class UpdateLocaleDto {
  @IsIn(Object.values(Locale))
  locale: Locale;
}
