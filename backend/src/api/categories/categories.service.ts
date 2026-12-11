import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import type { CategoryResponseDto } from './dto/category-response.dto.js';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<CategoryResponseDto[]> {
    return this.prisma.category.findMany({
      orderBy: { id: 'asc' },
      select: { id: true, slug: true, nameUk: true, nameEn: true },
    });
  }
}
