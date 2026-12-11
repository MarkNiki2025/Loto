import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CurrentUser, type AuthUser } from '../../../common/decorators/current-user.decorator.js';
import { AuthUserDto } from '../../auth/dto/auth-response.dto.js';
import { UsersService } from '../users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('me/become-seller')
  @HttpCode(HttpStatus.OK)
  becomeSeller(@CurrentUser() user: AuthUser): Promise<AuthUserDto> {
    return this.usersService.becomeSeller(user);
  }
}
