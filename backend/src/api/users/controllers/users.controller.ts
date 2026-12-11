import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
} from '@nestjs/common';
import {
  CurrentUser,
  type AuthUser,
} from '../../../common/decorators/current-user.decorator.js';
import { AuthUserDto } from '../../auth/dto/auth-response.dto.js';
import { UpdateLocaleDto } from '../dto/update-locale.dto.js';
import { UsersService } from '../users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('me/become-seller')
  @HttpCode(HttpStatus.OK)
  becomeSeller(@CurrentUser() user: AuthUser): Promise<AuthUserDto> {
    return this.usersService.becomeSeller(user);
  }

  @Patch('me/locale')
  updateLocale(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateLocaleDto,
  ): Promise<AuthUserDto> {
    return this.usersService.updateLocale(user.id, dto.locale);
  }
}
