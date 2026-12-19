import { useCallback } from 'react';

import { useSignedInLoader } from '@/features/auth';
import { projectApi } from '@/features/projects/api/project-api';
import type { ProjectApplication, ProjectContribution } from '@/features/projects/types/project.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export function useProjectApplications(projectId: string): AsyncResource<ProjectApplication[]> {
  const load = useCallback(() => projectApi.listApplications(projectId), [projectId]);
  return useAsyncResource(useSignedInLoader(load), 'Could not load applicants.');
}

export function useProjectContributions(projectId: string): AsyncResource<ProjectContribution[]> {
  const load = useCallback(() => projectApi.listContributions(projectId), [projectId]);
  return useAsyncResource(useSignedInLoader(load), 'Could not load backers.');
}
