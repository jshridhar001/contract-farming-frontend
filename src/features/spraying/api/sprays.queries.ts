import { queryOptions } from '@tanstack/react-query'
import { FIELD_PLANTATIONS_BASE } from '@/features/plantations/api/plantations.queries'
import type { FieldPlantation } from '@/features/plantations/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { getData } from '@/lib/api-client'
import { mockDelay } from '@/lib/mock'
import { getSampleSprayProgramme, listSampleSprayProgrammes } from './mock-data'
import type { SprayProgramme } from './types'

export const sprayKeys = {
  all: ['sprays'] as const,
  season: (farmingSeasonId: string) => [...sprayKeys.all, 'season', farmingSeasonId] as const,
  programme: (farmingSeasonId: string, programmeId: string) =>
    [...sprayKeys.season(farmingSeasonId), programmeId] as const,
}

async function seasonPlantations(season: Season) {
  return getData<FieldPlantation[]>(FIELD_PLANTATIONS_BASE, {
    params: { farmingSeasonId: season.id },
  })
}

/** Sample spray programmes. Plantations come from the live list so names match. */
export const sprayProgrammesQueryOptions = (season: Season) =>
  queryOptions({
    queryKey: sprayKeys.season(season.id),
    queryFn: async () => {
      const plantations = await seasonPlantations(season)
      return mockDelay<SprayProgramme[]>(listSampleSprayProgrammes(season, plantations))
    },
  })

export const sprayProgrammeQueryOptions = (season: Season, programmeId: string) =>
  queryOptions({
    queryKey: sprayKeys.programme(season.id, programmeId),
    queryFn: async () => {
      const plantations = await seasonPlantations(season)
      return mockDelay<SprayProgramme>(getSampleSprayProgramme(season, plantations, programmeId))
    },
  })
