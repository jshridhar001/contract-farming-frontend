import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { seasonKeys } from '@/features/seasons/api/seasons.queries'
import { deleteData, patchData, postData } from '@/lib/api-client'
import { FARMERS_BASE, ROSTER_BASE, farmerKeys } from './farmers.queries'
import type {
  AddToRosterResult,
  CreateFarmerBody,
  FarmerRecord,
  FarmerStatus,
  UpdateFarmerBody,
  UpdateFarmerResult,
} from './types'

/** Season set-up counts include the roster size, so seasons refresh too. */
const invalidateFarmers = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: farmerKeys.all }),
    queryClient.invalidateQueries({ queryKey: seasonKeys.all }),
  ])

export const createFarmerMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...farmerKeys.all, 'create'],
    mutationFn: (body: CreateFarmerBody) => postData<FarmerRecord>(FARMERS_BASE, body),
    meta: { successMessage: 'Farmer added', suppressErrorToast: true },
    onSuccess: () => invalidateFarmers(queryClient),
  })

export const updateFarmerMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...farmerKeys.all, 'update'],
    mutationFn: ({ id, changes }: { id: string; changes: UpdateFarmerBody }) =>
      patchData<UpdateFarmerResult>(`${FARMERS_BASE}/${id}`, changes),
    meta: { successMessage: 'Farmer updated', suppressErrorToast: true },
    onSuccess: () => invalidateFarmers(queryClient),
  })

export const setFarmerStatusMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...farmerKeys.all, 'status'],
    mutationFn: ({ id, status }: { id: string; status: FarmerStatus }) =>
      patchData<FarmerRecord>(`${FARMERS_BASE}/${id}/status`, { status }),
    meta: { successMessage: 'Farmer status updated', suppressErrorToast: true },
    onSuccess: () => invalidateFarmers(queryClient),
  })

export const deleteFarmerMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...farmerKeys.all, 'delete'],
    mutationFn: (id: string) => deleteData(`${FARMERS_BASE}/${id}`),
    meta: { successMessage: 'Farmer deleted', suppressErrorToast: true },
    onSuccess: () => invalidateFarmers(queryClient),
  })

export const addToRosterMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...farmerKeys.all, 'roster', 'add'],
    mutationFn: (body: { farmingSeasonId: string; farmerIds: string[]; remarks?: string }) =>
      postData<AddToRosterResult>(ROSTER_BASE, body),
    meta: { errorMessage: 'Could not add farmers to the season' },
    onSuccess: () => invalidateFarmers(queryClient),
  })

export const withdrawFromRosterMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...farmerKeys.all, 'roster', 'withdraw'],
    mutationFn: ({ id, remarks }: { id: string; remarks?: string }) =>
      patchData(`${ROSTER_BASE}/${id}/withdraw`, remarks === undefined ? {} : { remarks }),
    meta: { successMessage: 'Farmer withdrawn from the season', suppressErrorToast: true },
    onSuccess: () => invalidateFarmers(queryClient),
  })

export const reselectOnRosterMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...farmerKeys.all, 'roster', 'reselect'],
    mutationFn: (id: string) => patchData(`${ROSTER_BASE}/${id}/reselect`, {}),
    meta: {
      successMessage: 'Farmer selected for the season again',
      errorMessage: 'Could not select the farmer again',
    },
    onSuccess: () => invalidateFarmers(queryClient),
  })

export const removeFromRosterMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...farmerKeys.all, 'roster', 'remove'],
    mutationFn: (id: string) => deleteData(`${ROSTER_BASE}/${id}`),
    meta: { successMessage: 'Farmer removed from the season', suppressErrorToast: true },
    onSuccess: () => invalidateFarmers(queryClient),
  })
