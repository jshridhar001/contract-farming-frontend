import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { deleteData, patchData, postData } from '@/lib/api-client'
import { FIELD_PLANTATIONS_BASE, plantationKeys } from './plantations.queries'
import type {
  CreateFieldPlantationBody,
  FieldPlantation,
  UpdateFieldPlantationBody,
} from './types'

export const createFieldPlantationMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...plantationKeys.all, 'create'],
    mutationFn: (body: CreateFieldPlantationBody) =>
      postData<FieldPlantation>(FIELD_PLANTATIONS_BASE, body),
    meta: {
      successMessage: 'Plantation added.',
      suppressErrorToast: true,
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: plantationKeys.season(season.id) })
    },
  })

export const updateFieldPlantationMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...plantationKeys.all, 'update'],
    mutationFn: ({
      plantation,
      changes,
    }: {
      plantation: FieldPlantation
      changes: UpdateFieldPlantationBody
    }) => patchData<FieldPlantation>(`${FIELD_PLANTATIONS_BASE}/${plantation.id}`, changes),
    meta: {
      successMessage: 'Plantation updated.',
      suppressErrorToast: true,
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: plantationKeys.season(season.id) })
    },
  })

export const deleteFieldPlantationMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...plantationKeys.all, 'delete'],
    mutationFn: async (plantation: FieldPlantation) => {
      await deleteData(`${FIELD_PLANTATIONS_BASE}/${plantation.id}`)
      return plantation.id
    },
    meta: {
      successMessage: 'Plantation deleted.',
      suppressErrorToast: true,
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: plantationKeys.season(season.id) })
    },
  })
