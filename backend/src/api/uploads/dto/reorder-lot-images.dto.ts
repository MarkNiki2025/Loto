import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsUUID } from 'class-validator';
import { MAX_LOT_IMAGES } from '../uploads.constants.js';

export class ReorderLotImagesDto {
  @ApiProperty({
    type: [String],
    description: 'Image IDs in the desired order; the first image is the cover',
  })
  @IsArray()
  @ArrayMaxSize(MAX_LOT_IMAGES)
  @IsUUID('all', { each: true })
  imageIds: string[];
}
