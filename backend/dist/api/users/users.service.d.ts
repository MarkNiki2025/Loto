import { PrismaService } from '../../infra/prisma/prisma.service.js';
import type { AuthUserDto } from '../auth/dto/auth-response.dto.js';
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    becomeSeller(user: AuthUserDto): Promise<AuthUserDto>;
}
