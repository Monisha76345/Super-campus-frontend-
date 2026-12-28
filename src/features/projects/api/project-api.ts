import { z } from 'zod';

import {
  fundProjectResultSchema,
  projectApplicationSchema,
  projectContributionSchema,
  projectSchema,
} from '@/features/projects/schemas/project.schema';
import type {
  ApplyToProjectPayload,
  CreateProjectPayload,
  FundProjectPayload,
  FundProjectResult,
  Project,
  ProjectApplication,
  ProjectContribution,
  ProjectFilterParams,
  ProjectStatus,
  UpdateProjectPayload,
} from '@/features/projects/types/project.types';
import { attachedProjectPdf } from '@/features/projects/utils/project-documents';
import { apiRequest } from '@/lib/api/api-client';

const projectPath = (projectId: string, suffix = '') => `/projects/${encodeURIComponent(projectId)}${suffix}`;

export const projectApi = {
  async list(filters: ProjectFilterParams = {}): Promise<Project[]> {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.category) params.set('category', filters.category);
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    if (filters.mine) params.set('mine', 'true');
    if (filters.domain) params.set('domain', filters.domain);
    if (filters.supportOffered) params.set('supportOffered', filters.supportOffered);
    if (filters.supportRequired) params.set('supportRequired', filters.supportRequired);
    const query = params.toString();
    const projects = z.array(projectSchema).parse(await apiRequest<unknown>(`/projects${query ? `?${query}` : ''}`));
    return projects.map((project) => ({ ...project, pdfDocument: attachedProjectPdf(project) }));
  },

  async create(body: CreateProjectPayload): Promise<Project> {
    const project = projectSchema.parse(await apiRequest<unknown>('/projects', { method: 'POST', body }));
    return { ...project, pdfDocument: attachedProjectPdf(project) };
  },

  async update(projectId: string, body: UpdateProjectPayload): Promise<Project> {
    const project = projectSchema.parse(await apiRequest<unknown>(projectPath(projectId), { method: 'PATCH', body }));
    return { ...project, pdfDocument: attachedProjectPdf(project) };
  },

  async updateStatus(projectId: string, status: ProjectStatus): Promise<Project> {
    const project = projectSchema.parse(
      await apiRequest<unknown>(projectPath(projectId, '/status'), { method: 'PATCH', body: { status } }),
    );
    return { ...project, pdfDocument: attachedProjectPdf(project) };
  },

  async remove(projectId: string): Promise<void> {
    await apiRequest<unknown>(projectPath(projectId), { method: 'DELETE' });
  },

  async fund(projectId: string, body: FundProjectPayload): Promise<FundProjectResult> {
    const data = await apiRequest<unknown>(projectPath(projectId, '/fund'), { method: 'POST', body });
    return fundProjectResultSchema.parse(data);
  },

  async apply(projectId: string, body: ApplyToProjectPayload): Promise<ProjectApplication> {
    const data = await apiRequest<unknown>(projectPath(projectId, '/apply'), { method: 'POST', body });
    return projectApplicationSchema.parse(data);
  },

  async listApplications(projectId: string): Promise<ProjectApplication[]> {
    return z.array(projectApplicationSchema).parse(await apiRequest<unknown>(projectPath(projectId, '/applications')));
  },

  async listContributions(projectId: string): Promise<ProjectContribution[]> {
    const data = await apiRequest<unknown>(projectPath(projectId, '/contributions'));
    return z.array(projectContributionSchema).parse(data);
  },
};
