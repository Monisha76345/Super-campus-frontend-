import { useCallback } from 'react';

import { useSignedInLoader } from '@/features/auth';
import { projectApi } from '@/features/projects/api/project-api';
import type { Project, ProjectFilterParams } from '@/features/projects/types/project.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export function useProjects(filters: ProjectFilterParams): AsyncResource<Project[]> {
  const { status, category, search, mine, domain, supportOffered, supportRequired } = filters;
  const load = useCallback(
    () => projectApi.list({ status, category, search, mine, domain, supportOffered, supportRequired }),
    [status, category, search, mine, domain, supportOffered, supportRequired],
  );
  return useAsyncResource(useSignedInLoader(load), 'Could not load projects');
}
