import { projectApi } from '@/features/projects/api/project-api';
import type { CreateProjectPayload, Project, UpdateProjectPayload } from '@/features/projects/types/project.types';
import { isLocalFileUri } from '@/features/projects/utils/project-documents';
import { useMutation } from '@/hooks/use-mutation';
import { uploadMediaAsset } from '@/lib/api/media-upload';

/**
 * Uploads a newly picked PDF and swaps its local file:// path for the storage key.
 * A failed upload throws: saving the local path would make the PDF unreachable for everyone else.
 */
async function withUploadedPdf<T extends UpdateProjectPayload>(payload: T): Promise<T> {
  const pdf = payload.pdfDocument;
  if (!pdf?.uri || !isLocalFileUri(pdf.uri)) return payload;

  const uploaded = await uploadMediaAsset({
    uri: pdf.uri,
    mimeType: 'application/pdf',
    entityType: 'project',
    entityId: 'doc',
  });
  // Store the storage key, not the preview URL, so the link survives API host changes.
  return { ...payload, pdfDocument: { ...pdf, uri: uploaded.key } };
}

async function createProject(payload: CreateProjectPayload): Promise<Project> {
  return projectApi.create(await withUploadedPdf(payload));
}

async function updateProject(projectId: string, payload: UpdateProjectPayload): Promise<Project> {
  return projectApi.update(projectId, await withUploadedPdf(payload));
}

export function useProjectActions() {
  return {
    create: useMutation(createProject, 'Could not create project'),
    update: useMutation(updateProject, 'Could not update project'),
    updateStatus: useMutation(projectApi.updateStatus, 'Could not update status'),
    remove: useMutation(projectApi.remove, 'Could not delete project'),
    fund: useMutation(projectApi.fund, 'Could not complete contribution.'),
    apply: useMutation(projectApi.apply, 'Could not submit application.'),
  };
}
