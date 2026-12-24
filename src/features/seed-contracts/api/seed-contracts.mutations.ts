import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { farmerKeys } from '@/features/farmers/api/farmers.queries'
import { seedRequisitionKeys } from '@/features/seed-requisitions/api/seed-requisitions.queries'
import { patchData, postData } from '@/lib/api-client'
import { SEED_CONTRACTS_BASE, seedContractKeys } from './seed-contracts.queries'
import type { CreateSeedContractBody, SeedContract, UpdateSeedContractBody } from './types'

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

export const updateSeedContractMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...seedContractKeys.all, 'update'],
    mutationFn: ({
      contract: { id, unit },
      changes,
    }: {
      contract: Pick<SeedContract, 'id' | 'unit'>
      changes: UpdateSeedContractBody
    }) =>
      patchData<SeedContract>(
        `${SEED_CONTRACTS_BASE}/${unit === 'ACRES' ? 'acres' : 'bags'}/${id}`,
        changes,
      ),
    meta: { successMessage: 'Contract updated', suppressErrorToast: true },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: seedContractKeys.all }),
        // Requisitions show their contract's variety and seed size.
        queryClient.invalidateQueries({ queryKey: seedRequisitionKeys.all }),
      ]),
  })
