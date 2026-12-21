import { z } from 'zod';

import { UserFacingError } from '@/lib/api/api-error';
import { uploadMultipart } from '@/lib/api/multipart-upload';
import { publicEnv } from '@/lib/config/public-env';

const VIDEO_EXTENSION = /\.(mp4|mov|m4v|webm)$/i;

const uploadedDocumentSchema = z.object({
  key: z.string().nullish(),
  url: z.string().nullish(),
  documentId: z.number().nullish(),
});

export type MediaUploadOptions = {
  /** Local file URI from expo-image-picker (e.g. file:///...). */
  uri: string;
  mimeType?: string;
  /** Document record owner, e.g. 'post', 'community', 'chat'. */
  entityType?: string;
  entityId?: string;
};

export type UploadedMedia = { key: string; url: string };

export function isVideoUri(uri: string, mimeType?: string): boolean {
  return Boolean(mimeType?.startsWith('video/')) || VIDEO_EXTENSION.test(uri);
}

/** Displayable preview URL for a MinIO storage key. */
export function mediaPreviewUrl(key: string, isVideo: boolean = false): string {
  const params = new URLSearchParams({ key });
  if (isVideo) {
    params.set('type', 'video');
    params.set('ext', '.mp4');
  }
  return `${publicEnv.apiUrl}/document-uploader/preview?${params.toString()}`;
}

/** URL that makes browsers save the stored file (server sends it as an attachment) instead of displaying it. */
export function mediaDownloadUrl(key: string): string {
  const params = new URLSearchParams({ key, download: '1' });
  return `${publicEnv.apiUrl}/document-uploader/preview?${params.toString()}`;
}

/** Preview URL for a user's profile photo key, or `null` when the user has no photo. */
export function profilePhotoUri(photoKey: string | null): string | null {
  return photoKey ? mediaPreviewUrl(photoKey) : null;
}

/** Uploads one local file to the document-uploader (MinIO) and returns its storage key and preview URL. */
export async function uploadMediaAsset({
  uri,
  mimeType = 'image/jpeg',
  entityType = 'post',
  entityId = 'media',
}: MediaUploadOptions): Promise<UploadedMedia> {
  const params = new URLSearchParams({ entityType, entityId, refType: 'media', refId: '1' });
  const data = uploadedDocumentSchema.parse(
    await uploadMultipart({
      path: `/document-uploader?${params.toString()}`,
      fileUri: uri,
      fileName: uri.split('/').pop() || 'upload',
      mimeType,
    }),
  );
  const key = data.key || data.url;
  if (!key) {
    throw new UserFacingError('Media upload failed: no storage key returned');
  }
  return { key, url: mediaPreviewUrl(key, isVideoUri(uri, mimeType)) };
}

/**
 * Uploads several local URIs in sequence and returns their preview URLs.
 * Failures for individual files are logged but do not abort the batch.
 */
export async function uploadMediaBatch(
  uris: string[],
  options: Omit<MediaUploadOptions, 'uri' | 'mimeType'> = {},
): Promise<string[]> {
  const results: string[] = [];
  for (const uri of uris) {
    try {
      const mimeType = isVideoUri(uri) ? 'video/mp4' : 'image/jpeg';
      results.push((await uploadMediaAsset({ ...options, uri, mimeType })).url);
    } catch (err) {
      console.error('[media-upload] Failed to upload', uri, err);
    }
  }
  return results;
}
