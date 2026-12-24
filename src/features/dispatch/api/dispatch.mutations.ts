import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { seedRequisitionKeys } from '@/features/seed-requisitions/api/seed-requisitions.queries'
import { postData } from '@/lib/api-client'
import { SEED_DISPATCHES_BASE, dispatchKeys } from './dispatch.queries'
import type { CreateSeedDispatchBody, SeedDispatch } from './types'

/** Records a truck. The bags count as sent as soon as it is saved. */
export const createDispatchMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...dispatchKeys.all, 'create'],
    mutationFn: (body: CreateSeedDispatchBody) =>
      postData<SeedDispatch>(SEED_DISPATCHES_BASE, body),
    meta: {
      successMessage: 'Dispatch recorded. The bags are on the truck.',
      suppressErrorToast: true,
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: dispatchKeys.all })
      void queryClient.invalidateQueries({ queryKey: seedRequisitionKeys.all })
    },
  })
