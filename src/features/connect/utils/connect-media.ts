import type { CampusEvent } from '@/features/connect/types/connect.types';
import { mediaPreviewUrl } from '@/lib/api/media-upload';

const ABSOLUTE_URL = /^https?:\/\//i;

/** Fills `bannerUrl` from the stored banner key so screens only read one field. */
export function withEventBannerUrl(event: CampusEvent): CampusEvent {
  if (event.bannerUrl || !event.bannerKey) return event;
  const bannerUrl = ABSOLUTE_URL.test(event.bannerKey) ? event.bannerKey : mediaPreviewUrl(event.bannerKey);
  return { ...event, bannerUrl };
}
