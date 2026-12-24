import { queryOptions } from '@tanstack/react-query'
import { seedDispatchesQueryOptions } from '@/features/dispatch/api/dispatch.queries'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { getData } from '@/lib/api-client'
import type { FieldPlantation } from './types'

export const FIELD_PLANTATIONS_BASE = '/api/v1/field-plantations'

export const plantationKeys = {
  all: ['plantations'] as const,
  season: (farmingSeasonId: string) => [...plantationKeys.all, 'season', farmingSeasonId] as const,
}

export const fieldPlantationsQueryOptions = (season: Season) =>
  queryOptions({
    queryKey: plantationKeys.season(season.id),
    queryFn: () =>
      getData<FieldPlantation[]>(FIELD_PLANTATIONS_BASE, {
        params: { farmingSeasonId: season.id },
      }),
  })

/** Live trucks for the overview. Cancelled trucks are left out by the comparison. */
export const plantationDispatchesQueryOptions = (season: Season) =>
  seedDispatchesQueryOptions(season.id)
