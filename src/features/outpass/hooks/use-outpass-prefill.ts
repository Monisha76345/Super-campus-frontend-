import { useSignedInLoader } from '@/features/auth';
import { outpassApi } from '@/features/outpass/api/outpass-api';
import type { OutpassPrefill } from '@/features/outpass/types/outpass.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

/** Student details used to prefill the outpass form (parent phone, USN). */
export function useOutpassPrefill(enabled: boolean): AsyncResource<OutpassPrefill> {
  const load = useSignedInLoader(outpassApi.getPrefill, enabled);
  return useAsyncResource(load, 'Could not load your hostel details');
}
