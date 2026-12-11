import type { UserRole } from '../../../generated/prisma/client.js';

export class AuthUserDto {
  id: string;
  email: string;
  username: string;
  role: UserRole;
}

export class AuthResponseDto {
  accessToken: string;
  user: AuthUserDto;
}
