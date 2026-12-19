import { outpassApi } from '@/features/outpass/api/outpass-api';
import type { OutpassItem, ReviewOutpassInput } from '@/features/outpass/types/outpass.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

export function useReviewOutpass(): Mutation<[string, ReviewOutpassInput], OutpassItem> {
  return useMutation(outpassApi.reviewRequest, 'Could not review outpass');
}
