import { profileApi } from '@/features/profile/api/profile-api';
import type { DeleteAccountPayload, DeleteAccountResult } from '@/features/profile/types/profile.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

export function useDeleteAccount(): Mutation<[DeleteAccountPayload], DeleteAccountResult> {
  return useMutation(profileApi.deleteAccount, 'Could not delete your account. Please try again.');
}
