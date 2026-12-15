export type ImageVariant = 'original' | 'thumbnail';

export interface ImageFileResponse {
  path: string;
  mimeType: string;
  size: number;
}

export interface StoredImageMetadata {
  path: string;
  thumbPath: string;
  mimeType: string;
  size: number;
}

export interface UploadedImageFile {
  buffer: Buffer;
  mimetype: string;
  size: number;
}
