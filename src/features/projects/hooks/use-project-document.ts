import { DEFAULT_PROJECT_PDF_NAME } from '@/features/projects/constants/project.constants';
import type { ProjectDocument } from '@/features/projects/types/project.types';
import { useMutation } from '@/hooks/use-mutation';
import { mediaPreviewUrl } from '@/lib/api/media-upload';
import { openDocument } from '@/lib/files/open-document';

const PDF_MIME_TYPE = 'application/pdf';
const PDF_UTI = 'com.adobe.pdf';
const DIRECT_URI_PREFIXES = ['http://', 'https://', 'file://', 'content://'];

const resolveDocumentUrl = (uri: string) =>
  DIRECT_URI_PREFIXES.some((prefix) => uri.startsWith(prefix)) ? uri : mediaPreviewUrl(uri);

async function openProjectPdf(document: ProjectDocument): Promise<void> {
  const name = document.name || DEFAULT_PROJECT_PDF_NAME;
  await openDocument({
    url: resolveDocumentUrl(document.uri),
    fileName: name.toLowerCase().endsWith('.pdf') ? name : `${name}.pdf`,
    mimeType: PDF_MIME_TYPE,
    uti: PDF_UTI,
    dialogTitle: name,
  });
}

export function useProjectDocument() {
  return useMutation(openProjectPdf, 'Could not download or open the project PDF document.');
}
