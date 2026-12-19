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

export type UpdateGroupPayload = {
  name?: string;
  photoKey?: string;
  addMemberUserIds?: string[];
  removeUserId?: string;
};
