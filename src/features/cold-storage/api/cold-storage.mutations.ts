import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { patchData, postData } from '@/lib/api-client'
import { COLD_STORAGE_BASE, coldStorageKeys } from './cold-storage.queries'
import type {
  CreateFacilityStockBody,
  CreateNikasiBody,
  FacilityStock,
  NikasiGatePass,
  UpdateFacilityStockBody,
  UpdateNikasiBody,
} from './types'

/** Gate passes change the stock they draw from, so both lists are refreshed together. */
const invalidateColdStorage = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: coldStorageKeys.all })

export const createFacilityStockMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...coldStorageKeys.all, 'create-stock'],
    mutationFn: (body: CreateFacilityStockBody) =>
      postData<FacilityStock>(`${COLD_STORAGE_BASE}/stock`, body),
    meta: { successMessage: 'Stock added', suppressErrorToast: true },
    onSuccess: () => invalidateColdStorage(queryClient),
  })

export const createNikasiMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...coldStorageKeys.all, 'create-nikasi'],
    mutationFn: (body: CreateNikasiBody) =>
      postData<NikasiGatePass>(`${COLD_STORAGE_BASE}/nikasi`, body),
    meta: { successMessage: 'Nikasi gate pass created', suppressErrorToast: true },
    onSuccess: () => invalidateColdStorage(queryClient),
  })

export const cancelNikasiMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...coldStorageKeys.all, 'cancel-nikasi'],
    mutationFn: (id: string) =>
      patchData<NikasiGatePass>(`${COLD_STORAGE_BASE}/nikasi/${id}/cancel`, {}),
    meta: { successMessage: 'Gate pass cancelled', suppressErrorToast: true },
    onSuccess: () => invalidateColdStorage(queryClient),
  })

export const updateFacilityStockMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...coldStorageKeys.all, 'update-stock'],
    mutationFn: ({ id, changes }: { id: string; changes: UpdateFacilityStockBody }) =>
      patchData<FacilityStock>(`${COLD_STORAGE_BASE}/stock/${id}`, changes),
    meta: { successMessage: 'Stock updated', suppressErrorToast: true },
    onSuccess: () => invalidateColdStorage(queryClient),
  })

export const updateNikasiMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...coldStorageKeys.all, 'update-nikasi'],
    mutationFn: ({ id, changes }: { id: string; changes: UpdateNikasiBody }) =>
      patchData<NikasiGatePass>(`${COLD_STORAGE_BASE}/nikasi/${id}`, changes),
    meta: { successMessage: 'Gate pass updated', suppressErrorToast: true },
    onSuccess: () => invalidateColdStorage(queryClient),
  })
