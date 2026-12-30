import { connectApi } from '@/features/connect/api/connect-api';
import { EVENT_BANNER_MIME_TYPE } from '@/features/connect/constants/connect.constants';
import type { CampusEvent, CreateEventPayload } from '@/features/connect/types/connect.types';
import { useMutation } from '@/hooks/use-mutation';
import { uploadMediaAsset } from '@/lib/api/media-upload';

type CreateEventInput = Omit<CreateEventPayload, 'bannerKey'> & { bannerUri?: string | null };

async function createEvent({ bannerUri, ...payload }: CreateEventInput): Promise<CampusEvent> {
  const bannerKey = bannerUri
    ? (
        await uploadMediaAsset({
          uri: bannerUri,
          mimeType: EVENT_BANNER_MIME_TYPE,
          entityType: 'connect',
          entityId: 'event-banner',
        })
      ).key
    : undefined;
  return connectApi.createEvent({ ...payload, bannerKey });
}

export function useConnectActions() {
  return {
    createEvent: useMutation(createEvent, 'Could not publish event. Please check details.'),
    createClub: useMutation(connectApi.createClub, 'Failed to create club. Please try again.'),
    deleteClub: useMutation(connectApi.deleteClub, 'Failed to delete club. Please try again.'),
    createOpportunity: useMutation(connectApi.createOpportunity, 'Could not publish opportunity.'),
    toggleJoinClub: useMutation(connectApi.toggleJoinClub, 'Could not update club membership.'),
    sendConnectionRequest: useMutation(connectApi.sendConnectionRequest, 'Could not send connection request.'),
    respondToRequest: useMutation(connectApi.respondToRequest, 'Could not respond to request.'),
  };
}
