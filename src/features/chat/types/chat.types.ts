import type { z } from 'zod';

import type {
  chatMediaTypeSchema,
  chatMessageSchema,
  chatThreadSchema,
  createGroupFormSchema,
  participantSummarySchema,
  searchUserSchema,
} from '@/features/chat/schemas/chat.schema';

export type ParticipantSummary = z.infer<typeof participantSummarySchema>;
export type ChatThread = z.infer<typeof chatThreadSchema>;
export type ChatMediaType = z.infer<typeof chatMediaTypeSchema>;
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type SearchUser = z.infer<typeof searchUserSchema>;
export type CreateGroupPayload = z.output<typeof createGroupFormSchema>;

export type SendMessagePayload = {
  content: string;
  mediaUrl?: string;
  mediaType?: ChatMediaType;
};

export type KeyboardDockState = {
  /** Extra bottom offset for the Android absolute composer (0 on iOS / when resize already lifted the UI). */
  dockHeight: number;
  /** True while the soft keyboard is visible. */
  visible: boolean;
};

export type MessageLineMetrics = {
  lineCount: number;
  firstLineWidth: number;
};

export type UpdateGroupPayload = {
  name?: string;
  photoKey?: string;
  addMemberUserIds?: string[];
  removeUserId?: string;
};
