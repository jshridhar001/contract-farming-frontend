import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { FIELD_PLANTATIONS_BASE } from '@/features/plantations/api/plantations.queries'
import type { FieldPlantation } from '@/features/plantations/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { getData } from '@/lib/api-client'
import { mockDelay } from '@/lib/mock'
import { rougingKeys } from './rougings.queries'
import { createSampleRouging, deleteSampleRouging, updateSampleRouging } from './mock-data'
import type { CreateFieldRougingBody, FieldRouging, UpdateFieldRougingBody } from './types'

async function seasonPlantations(season: Season) {
  return getData<FieldPlantation[]>(FIELD_PLANTATIONS_BASE, {
    params: { farmingSeasonId: season.id },
  })
}

export const createFieldRougingMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...rougingKeys.all, 'create'],
    mutationFn: async (body: CreateFieldRougingBody) => {
      const plantations = await seasonPlantations(season)
      return mockDelay(createSampleRouging(season, plantations, body))
    },
    meta: {
      successMessage: 'Rouging added.',
      suppressErrorToast: true,
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: rougingKeys.season(season.id) })
    },
  })

export const updateFieldRougingMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...rougingKeys.all, 'update'],
    mutationFn: ({
      rouging,
      changes,
    }: {
      rouging: FieldRouging
      changes: UpdateFieldRougingBody
    }) => mockDelay(updateSampleRouging(season, rouging.id, changes)),
    meta: {
      successMessage: 'Rouging updated.',
      suppressErrorToast: true,
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: rougingKeys.season(season.id) })
    },
  })

export const deleteFieldRougingMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...rougingKeys.all, 'delete'],
    mutationFn: async (rouging: FieldRouging) => {
      await mockDelay(deleteSampleRouging(season, rouging.id))
      return rouging.id
    },
    meta: {
      successMessage: 'Rouging deleted.',
      suppressErrorToast: true,
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: rougingKeys.season(season.id) })
    },
  })
