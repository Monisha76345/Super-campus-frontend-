import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Linking } from 'react-native';

type OpenDocumentOptions = {
  url: string;
  fileName: string;
  mimeType: string;
  /** iOS Uniform Type Identifier, e.g. `com.adobe.pdf`. */
  uti?: string;
  dialogTitle?: string;
};

const isRemoteUrl = (url: string) => url.startsWith('http://') || url.startsWith('https://');
const safeFileName = (name: string) => name.replace(/[^a-zA-Z0-9._-]/g, '_');

/**
 * Downloads a remote document to app storage and hands it to the native share / open sheet.
 * Falls back to letting the OS open the original URL when sharing is unavailable or the download fails.
 */
export async function openDocument({ url, fileName, mimeType, uti, dialogTitle }: OpenDocumentOptions): Promise<void> {
  try {
    let localUri = url;
    if (isRemoteUrl(url)) {
      const targetDir = FileSystem.documentDirectory || FileSystem.cacheDirectory;
      const result = await FileSystem.downloadAsync(url, `${targetDir}${safeFileName(fileName)}`);
      localUri = result.uri;
    }

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(localUri, { mimeType, UTI: uti, dialogTitle });
    } else {
      await Linking.openURL(localUri);
    }
  } catch {
    await Linking.openURL(url);
  }
}
