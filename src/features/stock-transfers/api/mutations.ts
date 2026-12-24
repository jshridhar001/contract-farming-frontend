import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { patchData, postData } from '@/lib/api-client'
import { STOCK_TRANSFERS_BASE, stockTransferKeys } from './queries'
import type { CreateStockTransferBody, StockTransfer } from './types'

export const createTransferMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...stockTransferKeys.all, 'create'],
    mutationFn: (body: CreateStockTransferBody) =>
      postData<StockTransfer>(STOCK_TRANSFERS_BASE, body),
    meta: {
      successMessage: 'Transfer recorded. The bags have moved.',
      suppressErrorToast: true,
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: stockTransferKeys.all }),
  })

export const cancelTransferMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...stockTransferKeys.all, 'cancel'],
    mutationFn: (id: string) => patchData<StockTransfer>(`${STOCK_TRANSFERS_BASE}/${id}/cancel`, {}),
    meta: {
      successMessage: 'Transfer cancelled. The bags are back with the sending farmer.',
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: stockTransferKeys.all }),
  })
