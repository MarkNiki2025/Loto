import { ForbiddenException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LotStatus } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { UploadsService } from './uploads.service.js';

type TestImage = {
  id: string;
  lotId: number;
  position: number;
  path: string;
  thumbPath: string;
  mimeType: string;
  size: number;
};

const sellerId = 'seller-id';
const lotId = 12;

const createHarness = (ownerId = sellerId) => {
  const images: TestImage[] = [];
  const tx = {
    $queryRaw: vi.fn(async () => [{ id: lotId }]),
    lot: {
      findUnique: vi.fn(async () => ({
        sellerId: ownerId,
        status: LotStatus.DRAFT,
      })),
    },
    lotImage: {
      findMany: vi.fn(async () =>
        [...images].sort((a, b) => a.position - b.position),
      ),
      findUnique: vi.fn(async () => ({
        path: 'lots/12/image.png',
        thumbPath: 'lots/12/image-thumb.webp',
        mimeType: 'image/png',
        lot: { status: LotStatus.DRAFT, sellerId: ownerId },
      })),
      create: vi.fn(async ({ data }: { data: Omit<TestImage, 'id'> }) => {
        const image = { ...data, id: randomUUID() };
        images.push(image);
        return image;
      }),
      update: vi.fn(
        async ({
          where,
          data,
        }: {
          where: { id: string };
          data: { position: number };
        }) => {
          const image = images.find(({ id }) => id === where.id);
          if (!image) throw new Error('Test image not found');
          image.position = data.position;
          return image;
        },
      ),
    },
  };
  const prisma = {
    $transaction: vi.fn(
      async <T>(callback: (transaction: typeof tx) => Promise<T>) =>
        callback(tx),
    ),
  } as unknown as PrismaService;

  return { images, prisma, tx };
};

describe('UploadsService', () => {
  let uploadsDirectory: string;
  let previousUploadsDirectory: string | undefined;

  beforeEach(async () => {
    previousUploadsDirectory = process.env.UPLOADS_DIR;
    uploadsDirectory = await mkdtemp(join(tmpdir(), 'lot-uploads-'));
    process.env.UPLOADS_DIR = uploadsDirectory;
  });

  afterEach(async () => {
    if (previousUploadsDirectory === undefined) {
      delete process.env.UPLOADS_DIR;
    } else {
      process.env.UPLOADS_DIR = previousUploadsDirectory;
    }
    await rm(uploadsDirectory, { recursive: true, force: true });
  });

  it('stores a validated original and thumbnail and returns private API URLs', async () => {
    const { prisma, images } = createHarness();
    const service = new UploadsService(prisma);
    const buffer = await sharp({
      create: {
        width: 1600,
        height: 1000,
        channels: 3,
        background: { r: 12, g: 34, b: 56 },
      },
    })
      .png()
      .toBuffer();

    const response = await service.uploadLotImages(sellerId, lotId, [
      { buffer, mimetype: 'image/png', size: buffer.length },
    ]);

    expect(response.images).toEqual([{ id: expect.any(String) }]);
    expect(images).toHaveLength(1);

    const original = join(uploadsDirectory, images[0].path);
    const thumbnail = join(uploadsDirectory, images[0].thumbPath);
    await expect(stat(original)).resolves.toMatchObject({
      size: buffer.length,
    });
    await expect(stat(thumbnail)).resolves.toMatchObject({
      isFile: expect.any(Function),
    });
    await expect(sharp(thumbnail).metadata()).resolves.toMatchObject({
      format: 'webp',
      width: 800,
      height: 500,
    });
  });

  it('rejects invalid image content and does not create a database record', async () => {
    const { prisma, images } = createHarness();
    const service = new UploadsService(prisma);

    await expect(
      service.uploadLotImages(sellerId, lotId, [
        {
          buffer: Buffer.from('not an image'),
          mimetype: 'image/png',
          size: 12,
        },
      ]),
    ).rejects.toMatchObject({ status: 400 });

    expect(images).toHaveLength(0);
  });

  it('does not allow a seller to upload to another seller’s draft', async () => {
    const { prisma, images } = createHarness('another-seller');
    const service = new UploadsService(prisma);
    const buffer = await sharp({
      create: {
        width: 1,
        height: 1,
        channels: 3,
        background: { r: 12, g: 34, b: 56 },
      },
    })
      .png()
      .toBuffer();

    await expect(
      service.uploadLotImages(sellerId, lotId, [
        { buffer, mimetype: 'image/png', size: buffer.length },
      ]),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(images).toHaveLength(0);
  });

  it('does not serve draft images through the public endpoint', async () => {
    const { prisma } = createHarness();
    const service = new UploadsService(prisma);

    await expect(
      service.getPublicImage(randomUUID(), 'original'),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('updates positions in the requested order', async () => {
    const { prisma, images } = createHarness();
    const first = randomUUID();
    const second = randomUUID();
    images.push(
      {
        id: first,
        lotId,
        position: 0,
        path: 'lots/12/first.png',
        thumbPath: 'lots/12/first-thumb.webp',
        mimeType: 'image/png',
        size: 10,
      },
      {
        id: second,
        lotId,
        position: 1,
        path: 'lots/12/second.png',
        thumbPath: 'lots/12/second-thumb.webp',
        mimeType: 'image/png',
        size: 10,
      },
    );
    const service = new UploadsService(prisma);

    const response = await service.reorderLotImages(sellerId, lotId, {
      imageIds: [second, first],
    });

    expect(response.images.map(({ id, position }) => [id, position])).toEqual([
      [second, 0],
      [first, 1],
    ]);
  });
});
