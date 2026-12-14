import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { AccessTokenPayload } from '../../config/types/types.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { IS_PUBLIC_KEY } from '../constants/auth.constants.js';
import { apiError, ErrorCode } from '../constants/error-codes.js';
import type { AuthenticatedRequest } from '../decorators/current-user.decorator.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') {
      return true;
    }

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractBearerToken(request);

    if (!token) {
      throw new UnauthorizedException(
        apiError(ErrorCode.AUTH_MISSING_ACCESS_TOKEN, 'Missing access token'),
      );
    }

    const payload = await this.verifyToken(token);

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        locale: true,
        isBlocked: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException(
        apiError(ErrorCode.AUTH_USER_NOT_FOUND, 'User not found'),
      );
    }

    if (user.isBlocked) {
      throw new ForbiddenException(
        apiError(ErrorCode.AUTH_USER_BLOCKED, 'User is blocked'),
      );
    }

    const { isBlocked: _isBlocked, ...authUser } = user;
    request.user = authUser;

    return true;
  }

  private extractBearerToken(
    request: AuthenticatedRequest,
  ): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }

  private async verifyToken(token: string): Promise<AccessTokenPayload> {
    try {
      return await this.jwtService.verifyAsync<AccessTokenPayload>(token);
    } catch {
      throw new UnauthorizedException(
        apiError(
          ErrorCode.AUTH_INVALID_ACCESS_TOKEN,
          'Invalid or expired access token',
        ),
      );
    }
  }
}
