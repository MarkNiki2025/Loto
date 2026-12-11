import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';
import { apiError, ErrorCode } from '../../common/constants/error-codes.js';
import { jwtConfig } from '../../config/jwt.config.js';
import type { AccessTokenPayload } from '../../config/types/types.js';
import { Prisma, UserRole } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import type { AuthUserDto } from './dto/auth-response.dto.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import type { AuthResult } from './types/type.js';

const REFRESH_TOKEN_BYTES = 64;
const DAY_MS = 24 * 60 * 60 * 1000;

const AUTH_USER_SELECT = {
  id: true,
  email: true,
  username: true,
  role: true,
  locale: true,
} as const;

@Injectable()
export class AuthService {
  private readonly config = jwtConfig();
  private dummyPasswordHash?: Promise<string>;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const passwordHash = await hashPassword(dto.password);

    try {
      const user = await this.prisma.user.create({
        data: {
          email: dto.email,
          username: dto.username,
          passwordHash,
          role: dto.role ?? UserRole.BIDDER,
          locale: dto.locale,
          wallet: { create: {} },
        },
        select: AUTH_USER_SELECT,
      });

      return this.issueTokens(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          apiError(
            ErrorCode.AUTH_EMAIL_OR_USERNAME_TAKEN,
            'Email or username is already taken',
          ),
        );
      }
      throw error;
    }
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: { ...AUTH_USER_SELECT, passwordHash: true, isBlocked: true },
    });

    const storedHash =
      user?.passwordHash ?? (await this.getDummyPasswordHash());
    const isPasswordValid = await verifyPassword(dto.password, storedHash);

    if (!user || !isPasswordValid) {
      throw new UnauthorizedException(
        apiError(
          ErrorCode.AUTH_INVALID_CREDENTIALS,
          'Invalid email or password',
        ),
      );
    }

    if (user.isBlocked) {
      throw new ForbiddenException(
        apiError(ErrorCode.AUTH_USER_BLOCKED, 'User is blocked'),
      );
    }

    const {
      passwordHash: _passwordHash,
      isBlocked: _isBlocked,
      ...authUser
    } = user;
    return this.issueTokens(authUser);
  }

  async refresh(refreshToken: string | undefined): Promise<AuthResult> {
    if (!refreshToken) {
      throw new UnauthorizedException(
        apiError(ErrorCode.AUTH_MISSING_REFRESH_TOKEN, 'Missing refresh token'),
      );
    }

    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: this.hashToken(refreshToken) },
      select: {
        id: true,
        userId: true,
        revokedAt: true,
        expiresAt: true,
        user: { select: { ...AUTH_USER_SELECT, isBlocked: true } },
      },
    });

    if (!stored) {
      throw new UnauthorizedException(
        apiError(ErrorCode.AUTH_INVALID_REFRESH_TOKEN, 'Invalid refresh token'),
      );
    }

    if (stored.revokedAt) {
      await this.revokeAllUserTokens(stored.userId);
      throw new UnauthorizedException(
        apiError(
          ErrorCode.AUTH_REFRESH_TOKEN_REUSED,
          'Refresh token reuse detected',
        ),
      );
    }

    if (stored.expiresAt <= new Date()) {
      throw new UnauthorizedException(
        apiError(ErrorCode.AUTH_REFRESH_TOKEN_EXPIRED, 'Refresh token expired'),
      );
    }

    const { count } = await this.prisma.refreshToken.updateMany({
      where: { id: stored.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    if (count === 0) {
      await this.revokeAllUserTokens(stored.userId);
      throw new UnauthorizedException(
        apiError(
          ErrorCode.AUTH_REFRESH_TOKEN_REUSED,
          'Refresh token reuse detected',
        ),
      );
    }

    const { isBlocked, ...authUser } = stored.user;

    if (isBlocked) {
      throw new ForbiddenException(
        apiError(ErrorCode.AUTH_USER_BLOCKED, 'User is blocked'),
      );
    }

    return this.issueTokens(authUser);
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) {
      return;
    }

    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: this.hashToken(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async issueTokens(user: AuthUserDto): Promise<AuthResult> {
    const payload: AccessTokenPayload = { sub: user.id };
    const accessToken = await this.jwtService.signAsync(payload);

    const refreshToken = randomBytes(REFRESH_TOKEN_BYTES).toString('base64url');
    const refreshExpiresAt = new Date(
      Date.now() + this.config.refreshTtlDays * DAY_MS,
    );

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: refreshExpiresAt,
      },
    });

    return { accessToken, refreshToken, refreshExpiresAt, user };
  }

  private async revokeAllUserTokens(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private getDummyPasswordHash(): Promise<string> {
    this.dummyPasswordHash ??= hashPassword(randomBytes(16).toString('hex'));
    return this.dummyPasswordHash;
  }
}
