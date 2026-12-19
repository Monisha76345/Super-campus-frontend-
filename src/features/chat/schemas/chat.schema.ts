import { z } from 'zod';

import { CHAT_MEDIA_TYPES, MESSAGE_STATUSES, THREAD_TYPES } from '@/features/chat/constants/chat.constants';

export const participantSummarySchema = z.object({
  userId: z.string(),
  fullName: z.string(),
  usn: z.string().nullish().transform((value) => value ?? null),
  role: z.string(),
  initials: z.string(),
  department: z.string().nullish().transform((value) => value ?? null),
  photoKey: z.string().nullish(),
});

export const chatThreadSchema = z.object({
  id: z.string(),
  type: z.enum(THREAD_TYPES),
  name: z.string().nullish(),
  photoKey: z.string().nullish(),
  recipient: participantSummarySchema,
  participantsCount: z.number().optional(),
  participants: z.array(participantSummarySchema).optional(),
  lastMessageText: z.string().nullish().transform((value) => value ?? null),
  lastMessageAt: z.string().nullish().transform((value) => value ?? null),
  formattedDate: z.string().nullish().transform((value) => value ?? null),
  unreadCount: z.number().catch(0),
});

export const chatMediaTypeSchema = z.enum(CHAT_MEDIA_TYPES);

export const chatMessageSchema = z.object({
  id: z.string(),
  threadId: z.string(),
  senderId: z.string(),
  senderName: z.string(),
  senderUsn: z.string().nullish().transform((value) => value ?? null),
  senderPhotoKey: z.string().nullish(),
  senderInitials: z.string().nullish(),
  content: z.string(),
  mediaUrl: z.string().nullish(),
  mediaType: chatMediaTypeSchema.nullish(),
  status: z.enum(MESSAGE_STATUSES).catch('SENT'),
  isMine: z.boolean(),
  createdAt: z.string(),
  formattedTime: z.string(),
});

export const searchUserSchema = z.object({
  userId: z.string(),
  id: z.string().optional(),
  fullName: z.string(),
  usn: z.string().nullish().transform((value) => value ?? ''),
  collegeEmail: z.string().nullish().transform((value) => value ?? ''),
  role: z.string(),
  department: z.string().nullish().transform((value) => value ?? null),
  initials: z.string(),
  photoKey: z.string().nullish(),
});

export const createGroupFormSchema = z.object({
  name: z.string().trim().min(1, 'Please enter a group name'),
  memberUserIds: z.array(z.string()).min(1, 'Please select at least 1 member to add to the group'),
  photoKey: z.string().optional(),
});

/** Deep-link params that open the inbox straight into a conversation. */
export const inboxRouteParamsSchema = z.object({
  threadId: z.string().optional(),
  recipientId: z.string().optional(),
  recipientName: z.string().optional(),
  opportunityTitle: z.string().optional(),
  opportunityCompany: z.string().optional(),
});
