import { useAuthSession } from '@/features/auth';
import { ALL_BATCHES } from '@/features/connect/constants/connect.constants';
import { useConnectActions } from '@/features/connect/hooks/use-connect-actions';
import { useConnectMembers, useIncomingRequests, useMyConnections } from '@/features/connect/hooks/use-connect-members';
import type { ConnectionAction, DirectoryRole } from '@/features/connect/types/connect.types';
import { matchesMemberQuery } from '@/features/connect/utils/connect-members';

type DirectoryFilters = { role: DirectoryRole; batch: string; query: string };

/** People list for the Connect directory: role/batch search, or the user's own connections. */
export function useConnectDirectory({ role, batch, query }: DirectoryFilters) {
  const { user } = useAuthSession();
  const isConnections = role === 'Connections';
  const members = useConnectMembers(
    {
      role,
      batch: batch === ALL_BATCHES ? undefined : batch,
      query: query.trim() || undefined,
    },
    !isConnections,
  );
  const connections = useMyConnections(isConnections);
  const requests = useIncomingRequests();
  const { respondToRequest } = useConnectActions();

  const active = isConnections ? connections : members;
  const notSelf = (active.data ?? []).filter((member) => member.userId !== user?.id);
  const people = isConnections ? notSelf.filter((member) => matchesMemberQuery(member, query)) : notSelf;

  const refetch = async () => {
    await Promise.all([active.refetch(), requests.refetch()]);
  };

  const respond = async (connectionId: string, action: ConnectionAction) => {
    await respondToRequest.mutate(connectionId, action);
    await refetch();
  };

  return {
    people,
    isLoading: active.isLoading,
    isRefreshing: active.isRefreshing || requests.isRefreshing,
    error: active.error,
    refetch,
    incomingRequests: requests.data ?? [],
    respond,
    isResponding: respondToRequest.isPending,
  };
}
