import { outpassApi } from '@/features/outpass/api/outpass-api';
import type { CreateOutpassInput, OutpassItem } from '@/features/outpass/types/outpass.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

export function useCreateOutpass(): Mutation<[CreateOutpassInput], OutpassItem> {
  return useMutation(outpassApi.createRequest, 'Could not submit request');
}
