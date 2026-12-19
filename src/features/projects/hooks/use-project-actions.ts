import { projectApi } from '@/features/projects/api/project-api';
import type { CreateProjectPayload, Project } from '@/features/projects/types/project.types';
import { isLocalFileUri } from '@/features/projects/utils/project-documents';
import { useMutation } from '@/hooks/use-mutation';
import { uploadMediaAsset } from '@/lib/api/media-upload';

async function createProject(payload: CreateProjectPayload): Promise<Project> {
  const pdf = payload.pdfDocument;
  if (!pdf?.uri || !isLocalFileUri(pdf.uri)) return projectApi.create(payload);

  try {
    const uploaded = await uploadMediaAsset({
      uri: pdf.uri,
      mimeType: 'application/pdf',
      entityType: 'project',
      entityId: 'doc',
    });
    return projectApi.create({ ...payload, pdfDocument: { ...pdf, uri: uploaded.url } });
  } catch {
    // Publish without the brief rather than losing the whole project.
    return projectApi.create(payload);
  }
}

export function useProjectActions() {
  return {
    create: useMutation(createProject, 'Could not create project'),
    updateStatus: useMutation(projectApi.updateStatus, 'Could not update status'),
    remove: useMutation(projectApi.remove, 'Could not delete project'),
    fund: useMutation(projectApi.fund, 'Could not complete contribution.'),
    apply: useMutation(projectApi.apply, 'Could not submit application.'),
  };
}
