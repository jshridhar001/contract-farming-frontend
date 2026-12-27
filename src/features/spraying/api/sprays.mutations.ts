import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { FIELD_PLANTATIONS_BASE } from '@/features/plantations/api/plantations.queries'
import type { FieldPlantation } from '@/features/plantations/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { getData } from '@/lib/api-client'
import { mockDelay } from '@/lib/mock'
import { sprayKeys } from './sprays.queries'
import {
  recordSampleFollowUp,
  recordSampleSprayDone,
  recordSampleSprayVisit,
} from './mock-data'
import type { RecordFollowUpBody, RecordSprayDoneBody, RecordSprayVisitBody } from './types'

async function seasonPlantations(season: Season) {
  return getData<FieldPlantation[]>(FIELD_PLANTATIONS_BASE, {
    params: { farmingSeasonId: season.id },
  })
}

function invalidateProgrammes(queryClient: QueryClient, season: Season, programmeId: string) {
  void queryClient.invalidateQueries({ queryKey: sprayKeys.season(season.id) })
  void queryClient.invalidateQueries({ queryKey: sprayKeys.programme(season.id, programmeId) })
}

export const recordSprayDoneMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...sprayKeys.all, 'spray-done'],
    mutationFn: async (body: RecordSprayDoneBody) => {
      const plantations = await seasonPlantations(season)
      return mockDelay(recordSampleSprayDone(season, plantations, body))
    },
    meta: {
      successMessage: 'Spray recorded.',
      suppressErrorToast: true,
    },
    onSuccess: (programme) => invalidateProgrammes(queryClient, season, programme.id),
  })

export const recordFollowUpMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...sprayKeys.all, 'follow-up'],
    mutationFn: async (body: RecordFollowUpBody) => {
      const plantations = await seasonPlantations(season)
      return mockDelay(recordSampleFollowUp(season, plantations, body))
    },
    meta: {
      successMessage: 'Follow-up recorded.',
      suppressErrorToast: true,
    },
    onSuccess: (programme) => invalidateProgrammes(queryClient, season, programme.id),
  })

export const recordSprayVisitMutationOptions = (queryClient: QueryClient, season: Season) =>
  mutationOptions({
    mutationKey: [...sprayKeys.all, 'visit'],
    mutationFn: async (body: RecordSprayVisitBody) => {
      const plantations = await seasonPlantations(season)
      return mockDelay(recordSampleSprayVisit(season, plantations, body))
    },
    meta: {
      successMessage: 'Field visit recorded.',
      suppressErrorToast: true,
    },
    onSuccess: (programme) => invalidateProgrammes(queryClient, season, programme.id),
  })
