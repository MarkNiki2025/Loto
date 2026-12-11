import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser, type AuthUser } from '../../../common/decorators/current-user.decorator.js';
import { Public } from '../../../common/decorators/public.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { CatalogQueryDto } from '../dto/catalog-query.dto.js';
import { CatalogPageDto } from '../dto/catalog-response.dto.js';
import { CreateLotDto } from '../dto/create-lot.dto.js';
import { LotResponseDto } from '../dto/lot-response.dto.js';
import { UpdateLotDto } from '../dto/update-lot.dto.js';
import { LotsService } from '../lots.service.js';

@Controller('lots')
export class LotsController {
  constructor(private readonly lotsService: LotsService) {}

  @Public()
  @Get()
  findCatalog(@Query() query: CatalogQueryDto): Promise<CatalogPageDto> {
    return this.lotsService.findCatalog(query);
  }

  @Roles(UserRole.SELLER)
  @Get('my')
  findMine(@CurrentUser() user: AuthUser): Promise<LotResponseDto[]> {
    return this.lotsService.findMine(user.id);
  }

  @Roles(UserRole.SELLER)
  @Get('my/:id')
  findMineOne(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<LotResponseDto> {
    return this.lotsService.findOwnedLot(user.id, id);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<LotResponseDto> {
    return this.lotsService.findOnePublic(id);
  }

  @Roles(UserRole.SELLER)
  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateLotDto,
  ): Promise<LotResponseDto> {
    return this.lotsService.create(user.id, dto);
  }

  @Roles(UserRole.SELLER)
  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLotDto,
  ): Promise<LotResponseDto> {
    return this.lotsService.update(user.id, id, dto);
  }

  @Roles(UserRole.SELLER)
  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  submit(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<LotResponseDto> {
    return this.lotsService.submit(user.id, id);
  }

  @Roles(UserRole.SELLER)
  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  cancel(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<LotResponseDto> {
    return this.lotsService.cancelBySeller(user.id, id);
  }
}
