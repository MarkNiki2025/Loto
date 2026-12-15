import { ApiProperty } from '@nestjs/swagger';
import type { UploadedImageFile } from '../uploads.types.js';

export class UploadLotImagesDto {
  @ApiProperty({
    type: 'array',
    items: { type: 'string', format: 'binary' },
    description: 'Up to 5 JPEG, PNG, or WebP images, up to 5 MB each',
  })
  files: UploadedImageFile[];
}
