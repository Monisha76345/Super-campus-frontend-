import { useCallback, useEffect } from 'react';

import { useSignedInLoader } from '@/features/auth';
import { chatApi } from '@/features/chat/api/chat-api';
import {
  LOCAL_DIRECT_THREAD_PREFIX,
  MESSAGE_POLL_INTERVAL_MS,
} from '@/features/chat/constants/chat.constants';
import type { ChatMessage } from '@/features/chat/types/chat.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export const isLocalThreadId = (threadId: string) => threadId.startsWith(LOCAL_DIRECT_THREAD_PREFIX);

/** Messages for one conversation, polled while the thread is open. */
export function useThreadMessages(threadId: string): AsyncResource<ChatMessage[]> {
  const load = useCallback(() => chatApi.listMessages(threadId), [threadId]);
  const resource = useAsyncResource(
    useSignedInLoader(load, !isLocalThreadId(threadId)),
    'Could not load messages',
  );
  const { revalidate } = resource;

  useEffect(() => {
    const timer = setInterval(() => void revalidate(), MESSAGE_POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [revalidate]);

  return resource;
}
