import { apiRequest } from '@/lib/api/api-client';

export type ReportTargetType = 'DISCOVER_POST' | 'PROJECT' | 'EVENT';
export type ReportStatus = 'PENDING' | 'REMOVED' | 'DISMISSED';

export type ContentReport = {
  id: string;
  campusId: string;
  targetType: ReportTargetType;
  targetId: string;
  targetTitle: string | null;
  targetAuthorName: string | null;
  reason: string;
  details: string | null;
  reporterUserId: string;
  reporterName: string | null;
  reporterRole: string | null;
  status: ReportStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

export type CreateReportPayload = {
  targetType: ReportTargetType;
  targetId: string;
  reason: string;
  details?: string;
  targetTitle?: string | null;
  targetAuthorName?: string | null;
};

export const moderationApi = {
  createReport(body: CreateReportPayload): Promise<ContentReport> {
    return apiRequest<ContentReport>('/moderation/reports', {
      method: 'POST',
      body: {
        ...body,
        targetTitle: body.targetTitle ?? undefined,
        targetAuthorName: body.targetAuthorName ?? undefined,
      },
    });
  },

  listReports(status?: ReportStatus): Promise<ContentReport[]> {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return apiRequest<ContentReport[]>(`/moderation/reports${query}`);
  },

  removeContent(reportId: string): Promise<ContentReport> {
    return apiRequest<ContentReport>(`/moderation/reports/${encodeURIComponent(reportId)}/remove`, {
      method: 'POST',
    });
  },

  dismissReport(reportId: string): Promise<ContentReport> {
    return apiRequest<ContentReport>(`/moderation/reports/${encodeURIComponent(reportId)}/dismiss`, {
      method: 'POST',
    });
  },
};
