import { useCallback } from 'react';

import { useSignedInLoader } from '@/features/auth';
import { connectApi } from '@/features/connect/api/connect-api';
import type {
  CampusClub,
  CampusEvent,
  CampusOpportunity,
  OpportunityType,
} from '@/features/connect/types/connect.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export function useCampusEvents(enabled = true): AsyncResource<CampusEvent[]> {
  return useAsyncResource(useSignedInLoader(connectApi.listEvents, enabled), 'Could not load events');
}

export function useCampusClubs(enabled = true): AsyncResource<CampusClub[]> {
  return useAsyncResource(useSignedInLoader(connectApi.listClubs, enabled), 'Could not load clubs');
}

export function useOpportunities(type: OpportunityType, enabled = true): AsyncResource<CampusOpportunity[]> {
  const load = useCallback(() => connectApi.listOpportunities(type), [type]);
  return useAsyncResource(useSignedInLoader(load, enabled), 'Could not load opportunities');
}

export function useClubDetails(clubId: string | null): AsyncResource<CampusClub> {
  const load = useCallback(() => connectApi.getClub(clubId ?? ''), [clubId]);
  return useAsyncResource(useSignedInLoader(load, clubId != null), 'Could not load club');
}
