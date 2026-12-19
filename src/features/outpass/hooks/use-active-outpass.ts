import { useOutpassRequests } from '@/features/outpass/hooks/use-outpass-requests';
import type { OutpassItem } from '@/features/outpass/types/outpass.types';
import { pickActiveOutpass } from '@/features/outpass/utils/outpass-schedule';

type UseActiveOutpassReturn = {
  activeOutpass: OutpassItem | null;
  refetch: () => Promise<void>;
};

/** The signed-in student's current outpass, for home-screen summary cards. */
export function useActiveOutpass(): UseActiveOutpassReturn {
  const { data, refetch } = useOutpassRequests('mine');
  return { activeOutpass: data ? pickActiveOutpass(data) : null, refetch };
}
