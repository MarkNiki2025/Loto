import { Controller, Get } from '@nestjs/common';
import { Public } from '../../../common/decorators/public.decorator.js';
import { CategoriesService } from '../categories.service.js';
import { CategoryResponseDto } from '../dto/category-response.dto.js';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Public()
  @Get()
  findAll(): Promise<CategoryResponseDto[]> {
    return this.categoriesService.findAll();
  }
}
