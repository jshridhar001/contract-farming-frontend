import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { farmerKeys } from '@/features/farmers/api/farmers.queries'
import { postData } from '@/lib/api-client'
import { SEED_CONTRACTS_BASE, seedContractKeys } from './seed-contracts.queries'
import type { CreateSeedContractBody, SeedContract } from './types'

export const createSeedContractMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...seedContractKeys.all, 'create'],
    mutationFn: (body: CreateSeedContractBody) =>
      postData<SeedContract>(SEED_CONTRACTS_BASE, body),
    meta: { successMessage: 'Contract added', suppressErrorToast: true },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: seedContractKeys.all }),
        // A farmer with a contract can no longer be removed from the season.
        queryClient.invalidateQueries({ queryKey: farmerKeys.all }),
      ]),
  })
