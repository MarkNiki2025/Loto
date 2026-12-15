import { join } from 'node:path';

export const MAX_LOT_IMAGES = 5;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const THUMBNAIL_SIZE = 800;

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const getUploadsDirectory = (): string =>
  process.env.UPLOADS_DIR ?? join(process.cwd(), 'uploads');
