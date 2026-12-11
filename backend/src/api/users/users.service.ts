import { ForbiddenException, Injectable } from '@nestjs/common';
import { apiError, ErrorCode } from '../../common/constants/error-codes.js';
import { type Locale, UserRole } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import type { AuthUserDto } from '../auth/dto/auth-response.dto.js';

const USER_SELECT = {
  id: true,
  email: true,
  username: true,
  role: true,
  locale: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async becomeSeller(user: AuthUserDto): Promise<AuthUserDto> {
    if (user.role === UserRole.ADMIN) {
      throw new ForbiddenException(
        apiError(
          ErrorCode.USER_ADMIN_CANNOT_BECOME_SELLER,
          'Admins cannot become sellers',
        ),
      );
    }

    if (user.role === UserRole.SELLER) {
      return user;
    }

    return this.prisma.user.update({
      where: { id: user.id },
      data: { role: UserRole.SELLER },
      select: USER_SELECT,
    });
  }

  async updateLocale(userId: string, locale: Locale): Promise<AuthUserDto> {
    return this.prisma.user.update({
      where: { id: userId },
      data: { locale },
      select: USER_SELECT,
    });
  }
}
