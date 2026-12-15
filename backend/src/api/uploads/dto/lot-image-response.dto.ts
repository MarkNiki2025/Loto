import { ApiProperty } from '@nestjs/swagger';

export class LotImageResponseDto {
  id: string;
  position: number;
}

export class UploadedImageIdDto {
  id: string;
}

export class UploadImagesResponseDto {
  @ApiProperty({ type: [UploadedImageIdDto] })
  images: UploadedImageIdDto[];
}

export class ReorderImagesResponseDto {
  @ApiProperty({ type: [LotImageResponseDto] })
  images: LotImageResponseDto[];
}

export class DeleteImageResponseDto{
  id: string;
}
