import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  StreamableFile,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { createReadStream } from 'node:fs';
import {
  CurrentUser,
  type AuthUser,
} from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { apiError, ErrorCode } from '../../common/constants/error-codes.js';
import { UserRole } from '../../generated/prisma/client.js';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_LOT_IMAGES,
} from './uploads.constants.js';
import {
  DeleteImageResponseDto,
  ReorderImagesResponseDto,
  UploadImagesResponseDto,
} from './dto/lot-image-response.dto.js';
import { GetLotImageDto } from './dto/get-lot-image.dto.js';
import { ReorderLotImagesDto } from './dto/reorder-lot-images.dto.js';
import { UploadLotImagesDto } from './dto/upload-lot-images.dto.js';
import { UploadsService } from './uploads.service.js';
import type { UploadedImageFile } from './uploads.types.js';

@ApiTags('Uploads')
@Controller()
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Roles(UserRole.SELLER)
  @Post('lots/:lotId/images')
  @UseInterceptors(
    FilesInterceptor('files', MAX_LOT_IMAGES, {
      limits: {
        files: MAX_LOT_IMAGES,
        fileSize: MAX_IMAGE_SIZE_BYTES,
      },
      fileFilter: (_request, file, callback) => {
        if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
          callback(
            new BadRequestException(
              apiError(
                ErrorCode.UPLOAD_INVALID_IMAGE,
                'File must be JPEG, PNG, or WebP',
              ),
            ),
            false,
          );
          return;
        }

        callback(null, true);
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UploadLotImagesDto })
  @ApiOkResponse({ type: UploadImagesResponseDto })
  @ApiOperation({ summary: 'Upload images to a seller draft lot' })
  uploadLotImages(
    @CurrentUser() user: AuthUser,
    @Param('lotId', ParseIntPipe) lotId: number,
    @UploadedFiles() files: UploadedImageFile[] | undefined,
  ): Promise<UploadImagesResponseDto> {
    return this.uploadsService.uploadLotImages(user.id, lotId, files ?? []);
  }

  @Roles(UserRole.SELLER)
  @Patch('lots/:lotId/images/order')
  @ApiOkResponse({ type: ReorderImagesResponseDto })
  @ApiOperation({ summary: 'Change the order of images in a draft lot' })
  reorderLotImages(
    @CurrentUser() user: AuthUser,
    @Param('lotId', ParseIntPipe) lotId: number,
    @Body() dto: ReorderLotImagesDto,
  ): Promise<ReorderImagesResponseDto> {
    return this.uploadsService.reorderLotImages(user.id, lotId, dto);
  }

  @Roles(UserRole.SELLER)
  @Delete('lots/:lotId/images/:imageId')
  @ApiOkResponse({ type: DeleteImageResponseDto })
  @ApiOperation({ summary: 'Delete an image from a draft lot' })
  deleteLotImage(
    @CurrentUser() user: AuthUser,
    @Param('lotId', ParseIntPipe) lotId: number,
    @Param('imageId', ParseUUIDPipe) imageId: string,
  ): Promise<DeleteImageResponseDto> {
    return this.uploadsService.deleteLotImage(user.id, lotId, imageId);
  }

  @Public()
  @Post('uploads/public-image')
  @ApiBody({ type: GetLotImageDto })
  @ApiProduces('image/jpeg', 'image/png', 'image/webp')
  @ApiOperation({ summary: 'Get an image for a public lot by ID and variant' })
  async getPublicImage(
    @Body() dto: GetLotImageDto,
  ): Promise<StreamableFile> {
    return this.streamImage(
      await this.uploadsService.getPublicImage(dto.id, dto.type),
    );
  }

  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @Post('uploads/private-image')
  @ApiBody({ type: GetLotImageDto })
  @ApiProduces('image/jpeg', 'image/png', 'image/webp')
  @ApiOperation({ summary: 'Get a seller image by ID and variant' })
  async getOwnerImage(
    @CurrentUser() user: AuthUser,
    @Body() dto: GetLotImageDto,
  ): Promise<StreamableFile> {
    return this.streamImage(
      await this.uploadsService.getOwnerImage(
        user.id,
        user.role,
        dto.id,
        dto.type,
      ),
    );
  }

  private streamImage(
    file: Awaited<ReturnType<UploadsService['getPublicImage']>>,
  ): StreamableFile {
    return new StreamableFile(createReadStream(file.path), {
      type: file.mimeType,
      disposition: 'inline',
      length: file.size,
    });
  }
}
