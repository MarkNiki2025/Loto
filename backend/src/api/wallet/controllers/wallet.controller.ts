import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import {
  CurrentUser,
  type AuthUser,
} from '../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { DepositDto } from '../dto/deposit.dto.js';
import { TransactionsQueryDto } from '../dto/transactions-query.dto.js';
import { WalletResponseDto } from '../dto/wallet-response.dto.js';
import { WalletTransactionsPageDto } from '../dto/wallet-transaction-response.dto.js';
import { WalletService } from '../wallet.service.js';

@Roles(UserRole.BIDDER)
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get()
  getWallet(@CurrentUser() user: AuthUser): Promise<WalletResponseDto> {
    return this.walletService.getWallet(user.id);
  }

  @Get('transactions')
  getTransactions(
    @CurrentUser() user: AuthUser,
    @Query() query: TransactionsQueryDto,
  ): Promise<WalletTransactionsPageDto> {
    return this.walletService.getTransactions(user.id, query);
  }

  @Post('deposit')
  @HttpCode(HttpStatus.OK)
  deposit(
    @CurrentUser() user: AuthUser,
    @Body() dto: DepositDto,
  ): Promise<WalletResponseDto> {
    return this.walletService.deposit(user.id, dto.amount);
  }
}
