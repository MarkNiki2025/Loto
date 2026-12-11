import { type AuthUser } from '../../../common/decorators/current-user.decorator.js';
import { AuthUserDto } from '../../auth/dto/auth-response.dto.js';
import { UsersService } from '../users.service.js';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    becomeSeller(user: AuthUser): Promise<AuthUserDto>;
}
