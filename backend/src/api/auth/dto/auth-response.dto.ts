import type { Locale, UserRole } from '../../../generated/prisma/client.js';

export class AuthUserDto {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  locale: Locale;
}

export class AuthResponseDto {
  accessToken: string;
  user: AuthUserDto;
}
