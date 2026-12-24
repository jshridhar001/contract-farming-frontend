import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { FARMER_FIELDS_BASE } from '@/features/fields/api/fields.queries'
import type { FarmerField } from '@/features/fields/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { getData } from '@/lib/api-client'
import { mockDelay } from '@/lib/mock'
import { irrigationKeys } from './irrigations.queries'
import {
  createSampleIrrigation,
  deleteSampleIrrigation,
  updateSampleIrrigation,
} from './mock-data'
import type {
  CreateFieldIrrigationBody,
  FieldIrrigation,
  UpdateFieldIrrigationBody,
} from './types'

async function seasonFields(season: Season) {
  return getData<FarmerField[]>(FARMER_FIELDS_BASE, {
    params: { farmingSeasonId: season.id },
  })
}

export const createFieldIrrigationMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...irrigationKeys.all, 'create'],
    mutationFn: async (body: CreateFieldIrrigationBody) => {
      const fields = await seasonFields(season)
      return mockDelay(createSampleIrrigation(season, fields, body))
    },
    meta: {
      successMessage: 'Irrigation added.',
      suppressErrorToast: true,
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: irrigationKeys.season(season.id) })
    },
  })

export const updateFieldIrrigationMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...irrigationKeys.all, 'update'],
    mutationFn: ({
      irrigation,
      changes,
    }: {
      irrigation: FieldIrrigation
      changes: UpdateFieldIrrigationBody
    }) => mockDelay(updateSampleIrrigation(season, irrigation.id, changes)),
    meta: {
      successMessage: 'Irrigation updated.',
      suppressErrorToast: true,
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: irrigationKeys.season(season.id) })
    },
  })

export const deleteFieldIrrigationMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...irrigationKeys.all, 'delete'],
    mutationFn: async (irrigation: FieldIrrigation) => {
      await mockDelay(deleteSampleIrrigation(season, irrigation.id))
      return irrigation.id
    },
    meta: {
      successMessage: 'Irrigation deleted.',
      suppressErrorToast: true,
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: irrigationKeys.season(season.id) })
    },
  })
