import type { UserRole } from '../../../generated/prisma/client.js';
export declare class AuthUserDto {
    id: string;
    email: string;
    username: string;
    role: UserRole;
}
export declare class AuthResponseDto {
    accessToken: string;
    user: AuthUserDto;
}
