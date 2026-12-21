import * as FileSystem from 'expo-file-system/legacy';

import { UserFacingError } from '@/lib/api/api-error';
import { hideDownloadBanner, showDownloadBanner } from '@/lib/files/download-banner-store';
import { resolveLocalDocument } from '@/lib/files/local-document';

type SaveDocumentOptions = {
  /** Remote download URL or a local file:// URI. */
  url: string;
  fileName: string;
  mimeType: string;
};

const HTTP_OK = 200;
const PERCENT = 100;
const DOWNLOADS_FOLDER = 'Downloads/';

const isRemoteUrl = (url: string) => url.startsWith('http://') || url.startsWith('https://');
const safeFileName = (name: string) => name.replace(/[^a-zA-Z0-9._-]/g, '_');

async function downloadsDirectory(): Promise<string> {
  const root = FileSystem.documentDirectory ?? FileSystem.cacheDirectory;
  if (!root) throw new UserFacingError('Saving files is not available on this device.');
  const directory = `${root}${DOWNLOADS_FOLDER}`;
  await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
  return directory;
}

async function downloadWithProgress(url: string, fileName: string, mimeType: string): Promise<string> {
  const target = `${await downloadsDirectory()}${safeFileName(fileName)}`;
  const download = FileSystem.createDownloadResumable(url, target, {}, ({ totalBytesWritten, totalBytesExpectedToWrite }) => {
    const percent =
      totalBytesExpectedToWrite > 0 ? Math.round((totalBytesWritten / totalBytesExpectedToWrite) * PERCENT) : null;
    showDownloadBanner({ variant: 'progress', fileName, percent, mimeType });
  });
  const result = await download.downloadAsync();
  if (!result || result.status !== HTTP_OK) {
    await FileSystem.deleteAsync(target, { idempotent: true });
    throw new UserFacingError('The document could not be downloaded from the server. Please try again later.');
  }
  return result.uri;
}

/**
 * Downloads a document into app storage with a progress banner at the top of the screen; the finished
 * banner opens the file. Android 11+ blocks writing into the shared Download folder without a picker.
 */
export async function saveDocumentToDevice({ url, fileName, mimeType }: SaveDocumentOptions): Promise<string> {
  showDownloadBanner({ variant: 'progress', fileName, percent: 0, mimeType });
  try {
    const fileUri = isRemoteUrl(url)
      ? await downloadWithProgress(url, fileName, mimeType)
      : await resolveLocalDocument(url, fileName);
    showDownloadBanner({ variant: 'complete', fileName, percent: PERCENT, fileUri, mimeType });
    return fileUri;
  } catch (err) {
    hideDownloadBanner();
    throw err;
  }
}
