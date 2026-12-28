import { outpassApi } from '@/features/outpass/api/outpass-api';
import type { GateScanInput, GateScanResult } from '@/features/outpass/types/outpass.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

export function useGateScan(): Mutation<[GateScanInput], GateScanResult> {
  return useMutation(outpassApi.gateScan, 'Gate scan failed');
}
