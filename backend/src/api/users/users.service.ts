import { ForbiddenException, Injectable } from '@nestjs/common';
import { UserRole } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import type { AuthUserDto } from '../auth/dto/auth-response.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async becomeSeller(user: AuthUserDto): Promise<AuthUserDto> {
    if (user.role === UserRole.ADMIN) {
      throw new ForbiddenException('Admins cannot become sellers');
    }

    if (user.role === UserRole.SELLER) {
      return user;
    }

    return this.prisma.user.update({
      where: { id: user.id },
      data: { role: UserRole.SELLER },
      select: { id: true, email: true, username: true, role: true },
    });
  }
}
