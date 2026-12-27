import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { deleteData, patchData, postData } from '@/lib/api-client'
import { FIELD_IRRIGATIONS_BASE, irrigationKeys } from './irrigations.queries'
import type {
  CreateFieldIrrigationBody,
  FieldIrrigation,
  UpdateFieldIrrigationBody,
} from './types'

export const createFieldIrrigationMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...irrigationKeys.all, 'create'],
    mutationFn: (body: CreateFieldIrrigationBody) =>
      postData<FieldIrrigation>(FIELD_IRRIGATIONS_BASE, body),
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
    }) => patchData<FieldIrrigation>(`${FIELD_IRRIGATIONS_BASE}/${irrigation.id}`, changes),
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
      await deleteData(`${FIELD_IRRIGATIONS_BASE}/${irrigation.id}`)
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
