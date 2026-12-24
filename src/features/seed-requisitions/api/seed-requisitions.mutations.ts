import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { seedContractKeys } from '@/features/seed-contracts/api/seed-contracts.queries'
import { patchData, postData } from '@/lib/api-client'
import { SEED_REQUISITIONS_BASE, seedRequisitionKeys } from './seed-requisitions.queries'
import type {
  CreateSeedRequisitionBody,
  SeedRequisition,
  UpdateSeedRequisitionBody,
} from './types'

const invalidateRequisitions = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: seedRequisitionKeys.all }),
    // The contract's requested and remaining amounts have changed.
    queryClient.invalidateQueries({ queryKey: seedContractKeys.all }),
  ])

export const createSeedRequisitionMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...seedRequisitionKeys.all, 'create'],
    mutationFn: (body: CreateSeedRequisitionBody) =>
      postData<SeedRequisition>(SEED_REQUISITIONS_BASE, body),
    meta: { successMessage: 'Requisition added', suppressErrorToast: true },
    onSuccess: () => invalidateRequisitions(queryClient),
  })

export const updateSeedRequisitionMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...seedRequisitionKeys.all, 'update'],
    mutationFn: ({
      requisition: { id, unit },
      changes,
    }: {
      requisition: Pick<SeedRequisition, 'id' | 'unit'>
      changes: UpdateSeedRequisitionBody
    }) =>
      patchData<SeedRequisition>(
        `${SEED_REQUISITIONS_BASE}/${unit === 'ACRES' ? 'acres' : 'bags'}/${id}`,
        changes,
      ),
    meta: { successMessage: 'Requisition updated', suppressErrorToast: true },
    onSuccess: () => invalidateRequisitions(queryClient),
  })
