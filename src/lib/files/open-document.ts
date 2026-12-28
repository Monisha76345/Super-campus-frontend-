import * as FileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Sharing from 'expo-sharing';
import { Linking, Platform } from 'react-native';

import { resolveLocalDocument } from '@/lib/files/local-document';

type OpenDocumentOptions = {
  url: string;
  fileName: string;
  mimeType: string;
  /** iOS Uniform Type Identifier, e.g. `com.adobe.pdf`. */
  uti?: string;
  dialogTitle?: string;
};

const FLAG_GRANT_READ_URI_PERMISSION = 1;

/**
 * Opens a local file in another app. Android shows the "Open with" chooser (Drive, Adobe, …);
 * iOS has no chooser, so the share sheet is used.
 */
export async function openLocalDocument(
  fileUri: string,
  mimeType: string,
  options: { uti?: string; dialogTitle?: string } = {},
): Promise<void> {
  if (Platform.OS === 'android') {
    try {
      await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
        data: await FileSystem.getContentUriAsync(fileUri),
        type: mimeType,
        flags: FLAG_GRANT_READ_URI_PERMISSION,
      });
      return;
    } catch (err) {
      console.warn('[open-document] No app could open the file directly; falling back to the share sheet', err);
    }
  }

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri, { mimeType, UTI: options.uti, dialogTitle: options.dialogTitle });
  } else {
    await Linking.openURL(fileUri);
  }
}

/** Downloads a remote document to app storage and opens it. */
export async function openDocument({ url, fileName, mimeType, uti, dialogTitle }: OpenDocumentOptions): Promise<void> {
  const localUri = await resolveLocalDocument(url, fileName);
  await openLocalDocument(localUri, mimeType, { uti, dialogTitle });
}
