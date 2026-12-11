var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { REFRESH_COOKIE_NAME, REFRESH_COOKIE_PATH } from '../../../common/constants/auth.constants.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { Public } from '../../../common/decorators/public.decorator.js';
import { jwtConfig } from '../../../config/jwt.config.js';
import { AuthUserDto } from '../dto/auth-response.dto.js';
import { LoginDto } from '../dto/login.dto.js';
import { RegisterDto } from '../dto/register.dto.js';
import { AuthService } from '../auth.service.js';
let AuthController = class AuthController {
    authService;
    config = jwtConfig();
    constructor(authService) {
        this.authService = authService;
    }
    async register(dto, response) {
        const result = await this.authService.register(dto);
        return this.sendAuthResult(response, result);
    }
    async login(dto, response) {
        const result = await this.authService.login(dto);
        return this.sendAuthResult(response, result);
    }
    async refresh(request, response) {
        const result = await this.authService.refresh(this.readRefreshToken(request));
        return this.sendAuthResult(response, result);
    }
    async logout(request, response) {
        await this.authService.logout(this.readRefreshToken(request));
        response.clearCookie(REFRESH_COOKIE_NAME, { path: REFRESH_COOKIE_PATH });
    }
    me(user) {
        return user;
    }
    readRefreshToken(request) {
        const token = request.cookies?.[REFRESH_COOKIE_NAME];
        return typeof token === 'string' ? token : undefined;
    }
    sendAuthResult(response, result) {
        response.cookie(REFRESH_COOKIE_NAME, result.refreshToken, {
            httpOnly: true,
            secure: this.config.cookieSecure,
            sameSite: 'lax',
            path: REFRESH_COOKIE_PATH,
            expires: result.refreshExpiresAt,
        });
        return { accessToken: result.accessToken, user: result.user };
    }
};
__decorate([
    Public(),
    Post('register'),
    __param(0, Body()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [RegisterDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
__decorate([
    Public(),
    Post('login'),
    HttpCode(HttpStatus.OK),
    __param(0, Body()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [LoginDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    Public(),
    Post('refresh'),
    HttpCode(HttpStatus.OK),
    __param(0, Req()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
__decorate([
    Public(),
    Post('logout'),
    HttpCode(HttpStatus.NO_CONTENT),
    __param(0, Req()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logout", null);
__decorate([
    Get('me'),
    __param(0, CurrentUser()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", AuthUserDto)
], AuthController.prototype, "me", null);
AuthController = __decorate([
    Controller('auth'),
    __metadata("design:paramtypes", [AuthService])
], AuthController);
export { AuthController };
//# sourceMappingURL=auth.controller.js.map