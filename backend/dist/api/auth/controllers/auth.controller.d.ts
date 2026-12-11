import type { Request, Response } from 'express';
import { type AuthUser } from '../../../common/decorators/current-user.decorator.js';
import { AuthResponseDto, AuthUserDto } from '../dto/auth-response.dto.js';
import { LoginDto } from '../dto/login.dto.js';
import { RegisterDto } from '../dto/register.dto.js';
import { AuthService } from '../auth.service.js';
export declare class AuthController {
    private readonly authService;
    private readonly config;
    constructor(authService: AuthService);
    register(dto: RegisterDto, response: Response): Promise<AuthResponseDto>;
    login(dto: LoginDto, response: Response): Promise<AuthResponseDto>;
    refresh(request: Request, response: Response): Promise<AuthResponseDto>;
    logout(request: Request, response: Response): Promise<void>;
    me(user: AuthUser): AuthUserDto;
    private readRefreshToken;
    private sendAuthResult;
}
