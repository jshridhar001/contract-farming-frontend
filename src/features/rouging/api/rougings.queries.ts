import { queryOptions } from '@tanstack/react-query'
import { FIELD_PLANTATIONS_BASE } from '@/features/plantations/api/plantations.queries'
import type { FieldPlantation } from '@/features/plantations/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { getData } from '@/lib/api-client'
import { mockDelay } from '@/lib/mock'
import { listSampleRougings } from './mock-data'
import type { FieldRouging } from './types'

export const rougingKeys = {
  all: ['rougings'] as const,
  season: (farmingSeasonId: string) => [...rougingKeys.all, 'season', farmingSeasonId] as const,
}

/** Ten production sample rougings for 2026-27. Plantations come from the live list so names match. */
export const fieldRougingsQueryOptions = (season: Season) =>
  queryOptions({
    queryKey: rougingKeys.season(season.id),
    queryFn: async () => {
      const plantations = await getData<FieldPlantation[]>(FIELD_PLANTATIONS_BASE, {
        params: { farmingSeasonId: season.id },
      })
      return mockDelay<FieldRouging[]>(listSampleRougings(season, plantations))
    },
  })
