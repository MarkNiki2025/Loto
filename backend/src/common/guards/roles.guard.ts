import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../generated/prisma/client.js';
import { ROLES_KEY } from '../constants/auth.constants.js';
import { apiError, ErrorCode } from '../constants/error-codes.js';
import type { AuthenticatedRequest } from '../decorators/current-user.decorator.js';

const GRANTED_ROLES: Record<UserRole, readonly UserRole[]> = {
  [UserRole.BIDDER]: [UserRole.BIDDER],
  [UserRole.SELLER]: [UserRole.SELLER, UserRole.BIDDER],
  [UserRole.ADMIN]: [UserRole.ADMIN],
};

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== 'http') {
      return true;
    }

    const requiredRoles = this.reflector.getAllAndOverride<
      UserRole[] | undefined
    >(ROLES_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredRoles?.length) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const grantedRoles = user ? GRANTED_ROLES[user.role] : [];

    if (!requiredRoles.some((role) => grantedRoles.includes(role))) {
      throw new ForbiddenException(
        apiError(ErrorCode.AUTH_INSUFFICIENT_ROLE, 'Insufficient permissions'),
      );
    }

    return true;
  }
}
