import { chatApi } from '@/features/chat/api/chat-api';
import { useMutation } from '@/hooks/use-mutation';

/** Conversation mutations: open a DM, send, and manage group chats. */
export function useChatActions() {
  return {
    startDirect: useMutation(chatApi.startDirect, 'Could not open chat.'),
    loadThread: useMutation(chatApi.getThread, 'Could not load group details'),
    sendMessage: useMutation(chatApi.sendMessage, 'Message could not be sent.'),
    createGroup: useMutation(chatApi.createGroup, 'Could not create group.'),
    updateGroup: useMutation(chatApi.updateGroup, 'Could not update group.'),
  };
}
