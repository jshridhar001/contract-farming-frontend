import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { mockDelay } from '@/lib/mock'
import { addTransfer, cancelTransfer, type CreateStockTransferInput } from './memory-transfers'
import { stockTransferKeys } from './queries'

/** Adds to the in-memory list until the API exists. */
export const createTransferMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...stockTransferKeys.all, 'create'],
    mutationFn: (input: CreateStockTransferInput) => mockDelay(null).then(() => addTransfer(input)),
    meta: {
      successMessage: 'Transfer added to the sample list. It is not saved to the database yet.',
      suppressErrorToast: true,
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: stockTransferKeys.all }),
  })

/** Cancels a transfer in memory. Bags leave the totals until the page is refreshed. */
export const cancelTransferMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...stockTransferKeys.all, 'cancel'],
    mutationFn: (id: string) => mockDelay(null).then(() => cancelTransfer(id)),
    meta: {
      successMessage: 'Transfer cancelled in this session. It is not saved to the database yet.',
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: stockTransferKeys.all }),
  })
