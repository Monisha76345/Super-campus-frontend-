import * as FileSystem from 'expo-file-system/legacy';

import { UserFacingError } from '@/lib/api/api-error';

const HTTP_OK = 200;

const isRemoteUrl = (url: string) => url.startsWith('http://') || url.startsWith('https://');
const isLocalFileUrl = (url: string) => url.startsWith('file://');
const safeFileName = (name: string) => name.replace(/[^a-zA-Z0-9._-]/g, '_');

/** Returns a local file URI for the document, downloading it into app storage first when it is remote. */
export async function resolveLocalDocument(url: string, fileName: string): Promise<string> {
  if (isRemoteUrl(url)) {
    const targetDir = FileSystem.documentDirectory || FileSystem.cacheDirectory;
    const result = await FileSystem.downloadAsync(url, `${targetDir}${safeFileName(fileName)}`);
    if (result.status !== HTTP_OK) {
      throw new UserFacingError('The document could not be downloaded from the server. Please try again later.');
    }
    return result.uri;
  }

  if (isLocalFileUrl(url) && !(await FileSystem.getInfoAsync(url)).exists) {
    throw new UserFacingError(
      'This document was never uploaded to the server, so it is not available here. Ask the owner to attach it again.',
    );
  }
  return url;
}
