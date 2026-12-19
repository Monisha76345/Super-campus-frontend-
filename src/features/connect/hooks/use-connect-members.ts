import { useCallback } from 'react';

import { useSignedInLoader } from '@/features/auth';
import { connectApi } from '@/features/connect/api/connect-api';
import type {
  ConnectMember,
  IncomingConnectionRequest,
  MemberFilters,
} from '@/features/connect/types/connect.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export function useConnectMembers(filters: MemberFilters, enabled = true): AsyncResource<ConnectMember[]> {
  const { role, batch, query } = filters;
  const load = useCallback(() => connectApi.listMembers({ role, batch, query }), [role, batch, query]);
  return useAsyncResource(useSignedInLoader(load, enabled), 'Could not load members');
}

export function useMyConnections(enabled = true): AsyncResource<ConnectMember[]> {
  return useAsyncResource(useSignedInLoader(connectApi.listMyConnections, enabled), 'Could not load connections');
}

export function useIncomingRequests(enabled = true): AsyncResource<IncomingConnectionRequest[]> {
  return useAsyncResource(useSignedInLoader(connectApi.listIncomingRequests, enabled), 'Could not load requests');
}

export function useMemberProfile(userId: string): AsyncResource<ConnectMember> {
  const load = useCallback(() => connectApi.getMember(userId), [userId]);
  return useAsyncResource(useSignedInLoader(load), 'Could not load profile');
}
