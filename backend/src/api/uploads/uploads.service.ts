import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import sharp from 'sharp';
import {
  LotStatus,
  UserRole,
  type Prisma,
} from '../../generated/prisma/client.js';
import { apiError, ErrorCode } from '../../common/constants/error-codes.js';
import { PUBLIC_LOT_STATUSES } from '../lots/constants/lot-transitions.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_LOT_IMAGES,
  THUMBNAIL_SIZE,
  getUploadsDirectory,
} from './uploads.constants.js';
import {
  DeleteImageResponseDto,
  LotImageResponseDto,
  ReorderImagesResponseDto,
  UploadImagesResponseDto,
} from './dto/lot-image-response.dto.js';
import type { ReorderLotImagesDto } from './dto/reorder-lot-images.dto.js';
import type {
  ImageFileResponse,
  ImageVariant,
  StoredImageMetadata,
  UploadedImageFile,
} from './uploads.types.js';

type LotImageRecord = Prisma.LotImageGetPayload<{
  select: {
    id: true;
    position: true;
    path: true;
    thumbPath: true;
    mimeType: true;
    size: true;
  };
}>;

const MIME_TYPES_BY_FORMAT: Record<string, string> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

@Injectable()
export class UploadsService {
  private readonly uploadsDirectory = resolve(getUploadsDirectory());

  constructor(private readonly prisma: PrismaService) {}

  async uploadLotImages(
    sellerId: string,
    lotId: number,
    files: UploadedImageFile[],
  ): Promise<UploadImagesResponseDto> {
    if (!files.length) {
      throw new BadRequestException(
        apiError(
          ErrorCode.UPLOAD_INVALID_IMAGE,
          'At least one image is required',
        ),
      );
    }

    const storedPaths: string[] = [];

    try {
      const images = await this.prisma.$transaction(
        async (tx) => {
          await this.lockLot(tx, lotId);
          await this.assertDraftOwner(tx, sellerId, lotId);

          const existingImages = await tx.lotImage.findMany({
            where: { lotId },
            select: { id: true, position: true },
            orderBy: { position: 'asc' },
          });

          if (existingImages.length + files.length > MAX_LOT_IMAGES) {
            throw new BadRequestException(
              apiError(
                ErrorCode.UPLOAD_IMAGE_LIMIT_EXCEEDED,
                `A lot can have at most ${MAX_LOT_IMAGES} images`,
              ),
            );
          }

          const saved: LotImageRecord[] = [];

          for (const [index, file] of files.entries()) {
            const metadata = await this.saveImage(lotId, file, storedPaths);
            const image = await tx.lotImage.create({
              data: {
                lotId,
                position: existingImages.length + index,
                ...metadata,
              },
              select: {
                id: true,
                position: true,
                path: true,
                thumbPath: true,
                mimeType: true,
                size: true,
              },
            });
            saved.push(image);
          }

          return saved;
        },
        { maxWait: 5_000, timeout: 30_000 },
      );

      return { images: images.map(({ id }) => ({ id })) };
    } catch (error) {
      await this.removeStoredFiles(storedPaths);
      throw error;
    }
  }

  async reorderLotImages(
    sellerId: string,
    lotId: number,
    dto: ReorderLotImagesDto,
  ): Promise<ReorderImagesResponseDto> {
    return this.prisma.$transaction(async (tx) => {
      await this.lockLot(tx, lotId);
      await this.assertDraftOwner(tx, sellerId, lotId);

      const images = await tx.lotImage.findMany({
        where: { lotId },
        select: {
          id: true,
          position: true,
          path: true,
          thumbPath: true,
          mimeType: true,
          size: true,
        },
        orderBy: { position: 'asc' },
      });

      const imageIds = new Set(dto.imageIds);
      if (
        imageIds.size !== dto.imageIds.length ||
        images.length !== dto.imageIds.length ||
        images.some((image) => !imageIds.has(image.id))
      ) {
        throw new BadRequestException(
          apiError(
            ErrorCode.UPLOAD_INVALID_IMAGE_ORDER,
            'imageIds must contain every image for this lot exactly once',
          ),
        );
      }

      const imagesById = new Map(images.map((image) => [image.id, image]));
      const orderedImages: LotImageRecord[] = [];

      for (const [position, imageId] of dto.imageIds.entries()) {
        const image = imagesById.get(imageId);
        if (!image) {
          throw new BadRequestException(
            apiError(
              ErrorCode.UPLOAD_INVALID_IMAGE_ORDER,
              'imageIds must contain every image for this lot exactly once',
            ),
          );
        }

        const updated = await tx.lotImage.update({
          where: { id: imageId },
          data: { position },
          select: {
            id: true,
            position: true,
            path: true,
            thumbPath: true,
            mimeType: true,
            size: true,
          },
        });
        orderedImages.push(updated);
      }

      return {
        images: orderedImages.map((image) => this.toResponse(image)),
      };
    });
  }

  async deleteLotImage(
    sellerId: string,
    lotId: number,
    imageId: string,
  ): Promise<DeleteImageResponseDto> {
    const deleted = await this.prisma.$transaction(async (tx) => {
      await this.lockLot(tx, lotId);
      await this.assertDraftOwner(tx, sellerId, lotId);

      const image = await tx.lotImage.findFirst({
        where: { id: imageId, lotId },
        select: { id: true, path: true, thumbPath: true },
      });

      if (!image) {
        throw this.imageNotFound();
      }

      await tx.lotImage.delete({ where: { id: image.id } });

      const remainingImages = await tx.lotImage.findMany({
        where: { lotId },
        select: { id: true },
        orderBy: { position: 'asc' },
      });

      for (const [position, remaining] of remainingImages.entries()) {
        await tx.lotImage.update({
          where: { id: remaining.id },
          data: { position },
        });
      }

      return image;
    });

    await this.removeStoredFiles([
      this.resolveStoredPath(deleted.path),
      this.resolveStoredPath(deleted.thumbPath),
    ]);

    return { id: deleted.id };
  }

  async getPublicImage(
    imageId: string,
    variant: ImageVariant,
  ): Promise<ImageFileResponse> {
    const image = await this.prisma.lotImage.findUnique({
      where: { id: imageId },
      select: {
        path: true,
        thumbPath: true,
        mimeType: true,
        lot: { select: { status: true } },
      },
    });

    if (!image || !PUBLIC_LOT_STATUSES.includes(image.lot.status)) {
      throw this.imageNotFound();
    }

    return this.getFileResponse(image, variant);
  }

  async getOwnerImage(
    userId: string,
    userRole: UserRole,
    imageId: string,
    variant: ImageVariant,
  ): Promise<ImageFileResponse> {
    const image = await this.prisma.lotImage.findUnique({
      where: { id: imageId },
      select: {
        path: true,
        thumbPath: true,
        mimeType: true,
        lot: { select: { sellerId: true } },
      },
    });

    if (!image) {
      throw this.imageNotFound();
    }

    if (userRole !== UserRole.ADMIN && image.lot.sellerId !== userId) {
      throw new ForbiddenException(
        apiError(ErrorCode.LOT_NOT_OWNER, 'Lot belongs to another seller'),
      );
    }

    return this.getFileResponse(image, variant);
  }

  private async lockLot(
    tx: Prisma.TransactionClient,
    lotId: number,
  ): Promise<void> {
    const rows = await tx.$queryRaw<Array<{ id: number }>>`
      SELECT "id" FROM "Lot" WHERE "id" = ${lotId} FOR UPDATE
    `;

    if (!rows.length) {
      throw new NotFoundException(
        apiError(ErrorCode.LOT_NOT_FOUND, 'Lot not found'),
      );
    }
  }

  private async assertDraftOwner(
    tx: Prisma.TransactionClient,
    sellerId: string,
    lotId: number,
  ): Promise<void> {
    const lot = await tx.lot.findUnique({
      where: { id: lotId },
      select: { sellerId: true, status: true },
    });

    if (!lot) {
      throw new NotFoundException(
        apiError(ErrorCode.LOT_NOT_FOUND, 'Lot not found'),
      );
    }

    if (lot.sellerId !== sellerId) {
      throw new ForbiddenException(
        apiError(ErrorCode.LOT_NOT_OWNER, 'Lot belongs to another seller'),
      );
    }

    if (lot.status !== LotStatus.DRAFT) {
      throw new ConflictException(
        apiError(
          ErrorCode.LOT_NOT_EDITABLE,
          `Lot in status ${lot.status} cannot be edited`,
        ),
      );
    }
  }

  private async saveImage(
    lotId: number,
    file: UploadedImageFile,
    storedPaths: string[],
  ): Promise<StoredImageMetadata> {
    let metadata: Awaited<ReturnType<ReturnType<typeof sharp>['metadata']>>;
    try {
      metadata = await sharp(file.buffer, {
        failOn: 'error',
        limitInputPixels: 40_000_000,
      }).metadata();
    } catch {
      throw this.invalidImage();
    }

    const mimeType = metadata.format
      ? MIME_TYPES_BY_FORMAT[metadata.format]
      : undefined;
    if (!mimeType || !ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
      throw this.invalidImage();
    }

    const extension =
      mimeType === 'image/jpeg' ? 'jpg' : mimeType.slice('image/'.length);
    const fileId = randomUUID();
    const imageDirectory = join(this.uploadsDirectory, 'lots', String(lotId));
    const originalPath = join(imageDirectory, `${fileId}.${extension}`);
    const thumbnailPath = join(imageDirectory, `${fileId}-thumb.webp`);

    await mkdir(imageDirectory, { recursive: true });
    await writeFile(originalPath, file.buffer, { flag: 'wx' });
    storedPaths.push(originalPath);

    let thumbnail: Buffer;
    try {
      thumbnail = await sharp(file.buffer, {
        failOn: 'error',
        limitInputPixels: 40_000_000,
      })
        .rotate()
        .resize({
          width: THUMBNAIL_SIZE,
          height: THUMBNAIL_SIZE,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 80 })
        .toBuffer();
    } catch {
      throw this.invalidImage();
    }

    await writeFile(thumbnailPath, thumbnail, { flag: 'wx' });
    storedPaths.push(thumbnailPath);

    return {
      path: this.toStoredPath(originalPath),
      thumbPath: this.toStoredPath(thumbnailPath),
      mimeType,
      size: file.buffer.length,
    };
  }

  private toResponse(image: LotImageRecord): LotImageResponseDto {
    return {
      id: image.id,
      position: image.position,
    };
  }

  private async getFileResponse(
    image: { path: string; thumbPath: string; mimeType: string },
    variant: ImageVariant,
  ): Promise<ImageFileResponse> {
    const storedPath = variant === 'thumbnail' ? image.thumbPath : image.path;
    const path = this.resolveStoredPath(storedPath);
    const fileStats = await stat(path);

    if (!fileStats.isFile()) {
      throw new InternalServerErrorException(
        'Stored lot image is not a regular file',
      );
    }

    return {
      path,
      mimeType: variant === 'thumbnail' ? 'image/webp' : image.mimeType,
      size: fileStats.size,
    };
  }

  private toStoredPath(absolutePath: string): string {
    return relative(this.uploadsDirectory, absolutePath).split(sep).join('/');
  }

  private resolveStoredPath(storedPath: string): string {
    const path = resolve(this.uploadsDirectory, storedPath);
    if (!path.startsWith(`${this.uploadsDirectory}${sep}`)) {
      throw new InternalServerErrorException('Invalid stored lot image path');
    }
    return path;
  }

  private async removeStoredFiles(paths: string[]): Promise<void> {
    for (const path of paths) {
      await rm(path, { force: true });
    }
  }

  private invalidImage(): BadRequestException {
    return new BadRequestException(
      apiError(
        ErrorCode.UPLOAD_INVALID_IMAGE,
        'File must contain a valid JPEG, PNG, or WebP image',
      ),
    );
  }

  private imageNotFound(): NotFoundException {
    return new NotFoundException(
      apiError(ErrorCode.UPLOAD_IMAGE_NOT_FOUND, 'Image not found'),
    );
  }
}
