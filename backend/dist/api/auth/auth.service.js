var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ConflictException, ForbiddenException, Injectable, UnauthorizedException, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { jwtConfig } from '../../config/jwt.config.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
const scryptAsync = promisify(scrypt);
const PASSWORD_KEY_LENGTH = 64;
const PASSWORD_SALT_LENGTH = 16;
const REFRESH_TOKEN_BYTES = 64;
const DAY_MS = 24 * 60 * 60 * 1000;
const AUTH_USER_SELECT = { id: true, email: true, username: true, role: true };
let AuthService = class AuthService {
    prisma;
    jwtService;
    config = jwtConfig();
    dummyPasswordHash;
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async register(dto) {
        const passwordHash = await this.hashPassword(dto.password);
        try {
            const user = await this.prisma.user.create({
                data: {
                    email: dto.email,
                    username: dto.username,
                    passwordHash,
                    wallet: { create: {} },
                },
                select: AUTH_USER_SELECT,
            });
            return this.issueTokens(user);
        }
        catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new ConflictException('Email or username is already taken');
            }
            throw error;
        }
    }
    async login(dto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
            select: { ...AUTH_USER_SELECT, passwordHash: true, isBlocked: true },
        });
        const storedHash = user?.passwordHash ?? (await this.getDummyPasswordHash());
        const isPasswordValid = await this.verifyPassword(dto.password, storedHash);
        if (!user || !isPasswordValid) {
            throw new UnauthorizedException('Invalid email or password');
        }
        if (user.isBlocked) {
            throw new ForbiddenException('User is blocked');
        }
        const { passwordHash: _passwordHash, isBlocked: _isBlocked, ...authUser } = user;
        return this.issueTokens(authUser);
    }
    async refresh(refreshToken) {
        if (!refreshToken) {
            throw new UnauthorizedException('Missing refresh token');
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
            throw new UnauthorizedException('Invalid refresh token');
        }
        if (stored.revokedAt) {
            await this.revokeAllUserTokens(stored.userId);
            throw new UnauthorizedException('Refresh token reuse detected');
        }
        if (stored.expiresAt <= new Date()) {
            throw new UnauthorizedException('Refresh token expired');
        }
        const { count } = await this.prisma.refreshToken.updateMany({
            where: { id: stored.id, revokedAt: null },
            data: { revokedAt: new Date() },
        });
        if (count === 0) {
            await this.revokeAllUserTokens(stored.userId);
            throw new UnauthorizedException('Refresh token reuse detected');
        }
        const { isBlocked, ...authUser } = stored.user;
        if (isBlocked) {
            throw new ForbiddenException('User is blocked');
        }
        return this.issueTokens(authUser);
    }
    async logout(refreshToken) {
        if (!refreshToken) {
            return;
        }
        await this.prisma.refreshToken.updateMany({
            where: { tokenHash: this.hashToken(refreshToken), revokedAt: null },
            data: { revokedAt: new Date() },
        });
    }
    async issueTokens(user) {
        const payload = { sub: user.id };
        const accessToken = await this.jwtService.signAsync(payload);
        const refreshToken = randomBytes(REFRESH_TOKEN_BYTES).toString('base64url');
        const refreshExpiresAt = new Date(Date.now() + this.config.refreshTtlDays * DAY_MS);
        await this.prisma.refreshToken.create({
            data: {
                userId: user.id,
                tokenHash: this.hashToken(refreshToken),
                expiresAt: refreshExpiresAt,
            },
        });
        return { accessToken, refreshToken, refreshExpiresAt, user };
    }
    async revokeAllUserTokens(userId) {
        await this.prisma.refreshToken.updateMany({
            where: { userId, revokedAt: null },
            data: { revokedAt: new Date() },
        });
    }
    hashToken(token) {
        return createHash('sha256').update(token).digest('hex');
    }
    async hashPassword(password) {
        const salt = randomBytes(PASSWORD_SALT_LENGTH);
        const key = await scryptAsync(password, salt, PASSWORD_KEY_LENGTH);
        return `${salt.toString('base64')}:${key.toString('base64')}`;
    }
    async verifyPassword(password, storedHash) {
        const [saltBase64, keyBase64] = storedHash.split(':');
        if (!saltBase64 || !keyBase64) {
            return false;
        }
        const expectedKey = Buffer.from(keyBase64, 'base64');
        const actualKey = await scryptAsync(password, Buffer.from(saltBase64, 'base64'), expectedKey.length);
        return timingSafeEqual(actualKey, expectedKey);
    }
    getDummyPasswordHash() {
        this.dummyPasswordHash ??= this.hashPassword(randomBytes(16).toString('hex'));
        return this.dummyPasswordHash;
    }
};
AuthService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [PrismaService,
        JwtService])
], AuthService);
export { AuthService };
//# sourceMappingURL=auth.service.js.map