import { authApi } from '@/features/auth/api/auth-api';
import type {
  AlumniActivationFormValues,
  AlumniClaimFormValues,
  OtpDispatch,
  UserSession,
} from '@/features/auth/types/auth.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

type UseAlumniActivationReturn = {
  claim: Mutation<[AlumniClaimFormValues], void>;
  requestOtp: Mutation<[AlumniClaimFormValues], OtpDispatch>;
  activate: Mutation<[AlumniActivationFormValues], UserSession>;
  isPending: boolean;
};

/** Alumni claim → admin approval → OTP activation flow. */
export function useAlumniActivation(): UseAlumniActivationReturn {
  const claim = useMutation(authApi.claimAlumni, 'Could not submit the alumni request');
  const requestOtp = useMutation(
    authApi.requestAlumniOtp,
    'Could not send verification code. Ensure your claim was approved by admin.',
  );
  const activate = useMutation(authApi.verifyAlumniAndSetPassword, 'Verification failed. Please check the code.');

  return {
    claim,
    requestOtp,
    activate,
    isPending: claim.isPending || requestOtp.isPending || activate.isPending,
  };
}
