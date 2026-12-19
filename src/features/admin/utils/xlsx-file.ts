import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

import { UserFacingError } from '@/lib/api/api-error';

import {
  MIN_XLSX_BYTES,
  XLSX_MIME,
  XLSX_UTI,
  ZIP_SIGNATURE_BASE64_LENGTH,
} from '@/features/admin/constants/admin.constants';

/** .xlsx files are zip archives, which start with 'PK'. */
export async function hasZipSignature(fileUri: string): Promise<boolean> {
  const head = await FileSystem.readAsStringAsync(fileUri, {
    encoding: FileSystem.EncodingType.Base64,
    length: ZIP_SIGNATURE_BASE64_LENGTH,
    position: 0,
  });
  return globalThis.atob(head).startsWith('PK');
}

export function downloadBase64OnWeb(base64: string, filename: string): void {
  const binary = globalThis.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes.buffer], { type: XLSX_MIME });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(href);
}

/**
 * Same proven path as CDRMS: write base64 → share .xlsx.
 * Do NOT use the new File.write(Uint8Array) for Excel — it corrupts the zip on Android.
 */
export async function writeAndShareXlsxBase64(base64: string, filename: string, dialogTitle: string): Promise<void> {
  const root = FileSystem.cacheDirectory;
  if (!root) {
    throw new UserFacingError('Device storage is not available.');
  }

  const dest = `${root}${filename}`;
  await FileSystem.deleteAsync(dest, { idempotent: true });
  await FileSystem.writeAsStringAsync(dest, base64.replace(/\s+/g, ''), {
    encoding: FileSystem.EncodingType.Base64,
  });

  const info = await FileSystem.getInfoAsync(dest);
  if (!info.exists || !('size' in info) || !info.size || info.size < MIN_XLSX_BYTES) {
    throw new UserFacingError('Template file was not written correctly.');
  }
  if (!(await hasZipSignature(dest))) {
    throw new UserFacingError('Template file is corrupted. Please try Download Template again.');
  }
  if (!(await Sharing.isAvailableAsync())) {
    throw new UserFacingError('Sharing is not available. Open the file from Files / Downloads.');
  }

  await Sharing.shareAsync(dest, { mimeType: XLSX_MIME, dialogTitle, UTI: XLSX_UTI });
}

/**
 * Copy picker URI into app cache so upload has a readable file:// path.
 * Avoids "Missing READ permission" from FileSystemUploadTask on content:// URIs.
 */
export async function ensureReadableUploadUri(uri: string, fileName: string): Promise<string> {
  const cache = FileSystem.cacheDirectory;
  if (!cache) return uri;

  const safeName = fileName.replace(/[^\w.\-]+/g, '_') || 'directory-upload.xlsx';
  const dest = `${cache}campus-directory-upload-${Date.now()}-${safeName}`;
  try {
    await FileSystem.copyAsync({ from: uri, to: dest });
    return dest;
  } catch {
    return uri;
  }
}

export function isSpreadsheetFile(name: string, mimeType?: string): boolean {
  const lower = name.toLowerCase();
  const mime = mimeType?.toLowerCase() ?? '';
  return (
    ['.xlsx', '.xls', '.csv', '.txt'].some((ext) => lower.endsWith(ext)) ||
    mime.includes('sheet') ||
    mime.includes('excel') ||
    mime.includes('csv')
  );
}

export function isExcelFile(name: string, mimeType?: string): boolean {
  const lower = name.toLowerCase();
  return lower.endsWith('.xlsx') || lower.endsWith('.xls') || Boolean(mimeType?.includes('spreadsheet') || mimeType?.includes('excel'));
}

const BYTES_PER_KB = 1024;

export function formatFileSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < BYTES_PER_KB) return `${bytes} B`;
  if (bytes < BYTES_PER_KB * BYTES_PER_KB) return `${(bytes / BYTES_PER_KB).toFixed(1)} KB`;
  return `${(bytes / (BYTES_PER_KB * BYTES_PER_KB)).toFixed(1)} MB`;
}
