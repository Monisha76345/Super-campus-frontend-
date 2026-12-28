import { useCallback, useEffect, useState } from 'react';

import { referralStorage } from '@/features/referral/api/referral-storage';

type UseReferralReturn = {
  /** Applied referral code, `null` when none, `undefined` until storage has been read. */
  appliedCode: string | null | undefined;
  apply: (code: string, sourceUrl?: string) => Promise<void>;
  remove: () => Promise<void>;
};

/** Referral code saved on this device. */
export function useReferral(): UseReferralReturn {
  const [appliedCode, setAppliedCode] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    referralStorage.getReferral().then((saved) => {
      if (active) setAppliedCode(saved?.code ?? null);
    });
    return () => {
      active = false;
    };
  }, []);

  const apply = useCallback(async (code: string, sourceUrl?: string) => {
    await referralStorage.saveReferral({ code, appliedAt: new Date().toISOString(), sourceUrl });
    setAppliedCode(code);
  }, []);

  const remove = useCallback(async () => {
    await referralStorage.clear();
    setAppliedCode(null);
  }, []);

  return { appliedCode, apply, remove };
}
