import { outpassApi } from '@/features/outpass/api/outpass-api';
import type { OutpassItem } from '@/features/outpass/types/outpass.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

export function useCancelOutpass(): Mutation<[string], OutpassItem> {
  return useMutation(outpassApi.cancelRequest, 'Could not cancel request');
}
