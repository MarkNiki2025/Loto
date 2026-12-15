import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsUUID } from 'class-validator';

export class GetLotImageDto {
  @IsUUID('all')
  id: string;

  @ApiProperty({ enum: ['original', 'thumbnail'] })
  @IsIn(['original', 'thumbnail'])
  type: 'original' | 'thumbnail';
}
