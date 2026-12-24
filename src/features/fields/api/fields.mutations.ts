import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { patchData, postData } from '@/lib/api-client'
import { FARMER_FIELDS_BASE, fieldKeys } from './fields.queries'
import type { CreateFarmerFieldBody, FarmerField, UpdateFarmerFieldBody } from './types'

export const createFarmerFieldMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...fieldKeys.all, 'create'],
    mutationFn: (body: CreateFarmerFieldBody) => postData<FarmerField>(FARMER_FIELDS_BASE, body),
    meta: {
      successMessage: 'Field added.',
      suppressErrorToast: true,
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fieldKeys.season(season.id) })
    },
  })

export const updateFarmerFieldMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...fieldKeys.all, 'update'],
    mutationFn: ({ field, changes }: { field: FarmerField; changes: UpdateFarmerFieldBody }) =>
      patchData<FarmerField>(`${FARMER_FIELDS_BASE}/${field.id}`, changes, {
        params: { farmingSeasonId: season.id },
      }),
    meta: {
      successMessage: 'Field updated.',
      suppressErrorToast: true,
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: fieldKeys.all })
    },
  })
