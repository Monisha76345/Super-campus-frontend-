import { z } from 'zod';

import {
  campusClubSchema,
  campusEventSchema,
  campusOpportunitySchema,
  connectionResultSchema,
  connectMemberSchema,
  incomingConnectionRequestSchema,
} from '@/features/connect/schemas/connect.schema';
import type {
  CampusClub,
  CampusEvent,
  CampusOpportunity,
  ConnectionAction,
  ConnectionResult,
  ConnectMember,
  CreateClubPayload,
  CreateEventPayload,
  CreateOpportunityPayload,
  IncomingConnectionRequest,
  MemberFilters,
  OpportunityType,
} from '@/features/connect/types/connect.types';
import { withEventBannerUrl } from '@/features/connect/utils/connect-media';
import { apiRequest } from '@/lib/api/api-client';

const segment = (id: string) => encodeURIComponent(id);

export const connectApi = {
  async listEvents(): Promise<CampusEvent[]> {
    const events = z.array(campusEventSchema).parse(await apiRequest<unknown>('/connect/events'));
    return events.map(withEventBannerUrl);
  },

  async createEvent(body: CreateEventPayload): Promise<CampusEvent> {
    const event = campusEventSchema.parse(await apiRequest<unknown>('/connect/events', { method: 'POST', body }));
    return withEventBannerUrl(event);
  },

  async listClubs(): Promise<CampusClub[]> {
    return z.array(campusClubSchema).parse(await apiRequest<unknown>('/connect/clubs'));
  },

  async createClub(body: CreateClubPayload): Promise<CampusClub> {
    return campusClubSchema.parse(await apiRequest<unknown>('/connect/clubs', { method: 'POST', body }));
  },

  async getClub(clubId: string): Promise<CampusClub> {
    return campusClubSchema.parse(await apiRequest<unknown>(`/connect/clubs/${segment(clubId)}`));
  },

  async toggleJoinClub(clubId: string): Promise<CampusClub> {
    const data = await apiRequest<unknown>(`/connect/clubs/${segment(clubId)}/join`, { method: 'POST' });
    return campusClubSchema.parse(data);
  },

  async deleteClub(clubId: string): Promise<{ deleted: boolean }> {
    return apiRequest<{ deleted: boolean }>(`/connect/clubs/${segment(clubId)}`, { method: 'DELETE' });
  },

  async listOpportunities(type?: OpportunityType): Promise<CampusOpportunity[]> {
    const query = type ? `?${new URLSearchParams({ type })}` : '';
    return z.array(campusOpportunitySchema).parse(await apiRequest<unknown>(`/connect/opportunities${query}`));
  },

  async createOpportunity(body: CreateOpportunityPayload): Promise<CampusOpportunity> {
    const data = await apiRequest<unknown>('/connect/opportunities', { method: 'POST', body });
    return campusOpportunitySchema.parse(data);
  },

  async listMembers(filters: MemberFilters): Promise<ConnectMember[]> {
    const params = new URLSearchParams();
    if (filters.role) params.set('role', filters.role);
    if (filters.batch) params.set('batch', filters.batch);
    if (filters.query) params.set('q', filters.query);
    const query = params.toString();
    return z.array(connectMemberSchema).parse(await apiRequest<unknown>(`/connect/members${query ? `?${query}` : ''}`));
  },

  async getMember(userId: string): Promise<ConnectMember> {
    return connectMemberSchema.parse(await apiRequest<unknown>(`/connect/members/${segment(userId)}`));
  },

  async sendConnectionRequest(userId: string): Promise<ConnectionResult> {
    const data = await apiRequest<unknown>(`/connect/members/${segment(userId)}/connect`, { method: 'POST' });
    return connectionResultSchema.parse(data);
  },

  async listIncomingRequests(): Promise<IncomingConnectionRequest[]> {
    return z.array(incomingConnectionRequestSchema).parse(await apiRequest<unknown>('/connect/requests/incoming'));
  },

  async respondToRequest(connectionId: string, action: ConnectionAction): Promise<ConnectionResult> {
    const data = await apiRequest<unknown>(`/connect/requests/${segment(connectionId)}/respond`, {
      method: 'POST',
      body: { action },
    });
    return connectionResultSchema.parse(data);
  },

  async listMyConnections(): Promise<ConnectMember[]> {
    return z.array(connectMemberSchema).parse(await apiRequest<unknown>('/connect/connections/mine'));
  },
};
