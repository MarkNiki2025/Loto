import { AuthUserDto } from "../dto/auth-response.dto.js";
export interface AuthResult {
    accessToken: string;
    refreshToken: string;
    refreshExpiresAt: Date;
    user: AuthUserDto;
}
