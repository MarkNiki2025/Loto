import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import type { AuthResult } from './types/type.js';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    private readonly config;
    private dummyPasswordHash?;
    constructor(prisma: PrismaService, jwtService: JwtService);
    register(dto: RegisterDto): Promise<AuthResult>;
    login(dto: LoginDto): Promise<AuthResult>;
    refresh(refreshToken: string | undefined): Promise<AuthResult>;
    logout(refreshToken: string | undefined): Promise<void>;
    private issueTokens;
    private revokeAllUserTokens;
    private hashToken;
    private hashPassword;
    private verifyPassword;
    private getDummyPasswordHash;
}
