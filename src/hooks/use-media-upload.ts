import {
  type MediaUploadOptions,
  type UploadedMedia,
  uploadMediaAsset,
  uploadMediaBatch,
} from '@/lib/api/media-upload';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

type UseMediaUploadReturn = {
  upload: Mutation<[MediaUploadOptions], UploadedMedia>;
  uploadBatch: Mutation<[string[], Omit<MediaUploadOptions, 'uri' | 'mimeType'>?], string[]>;
};

/** Uploads photos / videos picked on the device to campus media storage. */
export function useMediaUpload(): UseMediaUploadReturn {
  return {
    upload: useMutation(uploadMediaAsset, 'Media upload failed'),
    uploadBatch: useMutation(uploadMediaBatch, 'Media upload failed'),
  };
}
