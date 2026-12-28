import type { ProjectDocument } from '@/features/projects/types/project.types';
import { projectPdfFileName } from '@/features/projects/utils/project-documents';
import { useMutation } from '@/hooks/use-mutation';
import { mediaDownloadUrl } from '@/lib/api/media-upload';
import { saveDocumentToDevice } from '@/lib/files/save-document';

const PDF_MIME_TYPE = 'application/pdf';
const DIRECT_URI_PREFIXES = ['http://', 'https://', 'file://', 'content://'];

const resolveDocumentUrl = (uri: string) =>
  DIRECT_URI_PREFIXES.some((prefix) => uri.startsWith(prefix)) ? uri : mediaDownloadUrl(uri);

/** Resolves with the saved local file URI; progress and "tap to open" show in the download banner. */
async function downloadProjectPdf(document: ProjectDocument): Promise<string> {
  return saveDocumentToDevice({
    url: resolveDocumentUrl(document.uri),
    fileName: projectPdfFileName(document),
    mimeType: PDF_MIME_TYPE,
  });
}

export function useProjectDocument() {
  return useMutation(downloadProjectPdf, 'Could not download the project PDF document.');
}
