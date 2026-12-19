import { DEFAULT_PROJECT_PDF_NAME } from '@/features/projects/constants/project.constants';
import type { Project, ProjectDocument } from '@/features/projects/types/project.types';

const isPdfMedia = (media: Project['media'][number]) =>
  media.mediaType === 'DOCUMENT' ||
  media.fileUrl.toLowerCase().includes('.pdf') ||
  Boolean(media.fileName?.toLowerCase().endsWith('.pdf')) ||
  media.fileUrl.includes('document-uploader');

/** The project's PDF brief: the explicit attachment, else the first document in its media. */
export function attachedProjectPdf(project: Project): ProjectDocument | null {
  if (project.pdfDocument?.uri) return project.pdfDocument;
  const doc = project.media.find(isPdfMedia);
  return doc ? { name: doc.fileName || DEFAULT_PROJECT_PDF_NAME, uri: doc.fileUrl } : null;
}

export const isLocalFileUri = (uri: string) => uri.startsWith('file://');
