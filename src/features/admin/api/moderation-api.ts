import { apiRequest, apiRequestAllPages } from '@/lib/api/api-client';

export type ReportTargetType =
  | 'POST'
  | 'DISCOVER_POST'
  | 'COMMENT'
  | 'STORY'
  | 'CHAT_MESSAGE'
  | 'CLUB'
  | 'EVENT'
  | 'OPPORTUNITY'
  | 'MARKETPLACE_ITEM'
  | 'PROJECT'
  | 'USER';

export type ReportReasonCode =
  | 'SPAM'
  | 'HARASSMENT'
  | 'HATE_SPEECH'
  | 'INAPPROPRIATE_CONTENT'
  | 'MISINFORMATION'
  | 'SCAM'
  | 'PRIVACY_VIOLATION'
  | 'OTHER';

export type ReportStatus = 'PENDING' | 'REVIEWING' | 'ACTION_TAKEN' | 'DISMISSED';

export type ReportAction = 'NONE' | 'CONTENT_REMOVED' | 'USER_SUSPENDED' | 'WARNED';

export type ContentReport = {
  id: string;
  campusId: string;
  reporterId: string;
  reporterName: string | null;
  targetType: Exclude<ReportTargetType, 'DISCOVER_POST'>;
  targetId: string;
  parentTargetId: string | null;
  targetAuthorId: string | null;
  targetAuthorName: string | null;
  reason: ReportReasonCode;
  details: string | null;
  contentSnapshot: string | null;
  status: ReportStatus;
  actionTaken: ReportAction;
  reviewedBy: string | null;
  reviewedAt: string | null;
  resolutionNotes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BlockedUser = {
  id: string;
  blockedUserId: string;
  blockedUserName: string;
  blockedUserPhotoKey: string | null;
  reason: string | null;
  createdAt: string;
};

export type CreateReportPayload = {
  targetType: ReportTargetType;
  targetId: string;
  parentTargetId?: string;
  reason: ReportReasonCode;
  details?: string;
  blockUser?: boolean;
};

function normalizeTargetType(targetType: ReportTargetType): Exclude<ReportTargetType, 'DISCOVER_POST'> {
  return targetType === 'DISCOVER_POST' ? 'POST' : targetType;
}

export const moderationApi = {
  createReport(body: CreateReportPayload): Promise<ContentReport> {
    return apiRequest<ContentReport>('/moderation/reports', {
      method: 'POST',
      body: {
        targetType: normalizeTargetType(body.targetType),
        targetId: body.targetId,
        ...(body.parentTargetId ? { parentTargetId: body.parentTargetId } : {}),
        reason: body.reason,
        ...(body.details?.trim() ? { details: body.details.trim() } : {}),
        ...(body.blockUser !== undefined ? { blockUser: body.blockUser } : {}),
      },
    });
  },

  async listReports(status?: ReportStatus): Promise<ContentReport[]> {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const items = await apiRequestAllPages(`/moderation/reports${query}`);
    return items as ContentReport[];
  },

  async listMyReports(): Promise<ContentReport[]> {
    const items = await apiRequestAllPages('/moderation/reports/my');
    return items as ContentReport[];
  },

  removeContent(reportId: string, resolutionNotes?: string): Promise<ContentReport> {
    return apiRequest<ContentReport>(`/moderation/reports/${encodeURIComponent(reportId)}`, {
      method: 'PATCH',
      body: {
        status: 'ACTION_TAKEN',
        actionTaken: 'CONTENT_REMOVED',
        ...(resolutionNotes?.trim() ? { resolutionNotes: resolutionNotes.trim() } : {}),
      },
    });
  },

  suspendAuthor(reportId: string, resolutionNotes?: string): Promise<ContentReport> {
    return apiRequest<ContentReport>(`/moderation/reports/${encodeURIComponent(reportId)}`, {
      method: 'PATCH',
      body: {
        status: 'ACTION_TAKEN',
        actionTaken: 'USER_SUSPENDED',
        ...(resolutionNotes?.trim() ? { resolutionNotes: resolutionNotes.trim() } : {}),
      },
    });
  },

  dismissReport(reportId: string, resolutionNotes?: string): Promise<ContentReport> {
    return apiRequest<ContentReport>(`/moderation/reports/${encodeURIComponent(reportId)}`, {
      method: 'PATCH',
      body: {
        status: 'DISMISSED',
        actionTaken: 'NONE',
        ...(resolutionNotes?.trim() ? { resolutionNotes: resolutionNotes.trim() } : {}),
      },
    });
  },

  async listBlockedUsers(): Promise<BlockedUser[]> {
    const items = await apiRequestAllPages('/moderation/blocks');
    return items as BlockedUser[];
  },

  blockUser(blockedUserId: string, reason?: string): Promise<BlockedUser> {
    return apiRequest<BlockedUser>('/moderation/blocks', {
      method: 'POST',
      body: {
        blockedUserId,
        ...(reason?.trim() ? { reason: reason.trim() } : {}),
      },
    });
  },

  unblockUser(blockedUserId: string): Promise<{ unblocked: boolean }> {
    return apiRequest<{ unblocked: boolean }>(`/moderation/blocks/${encodeURIComponent(blockedUserId)}`, {
      method: 'DELETE',
    });
  },
};
