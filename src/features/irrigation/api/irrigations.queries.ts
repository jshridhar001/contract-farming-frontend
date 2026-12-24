import { queryOptions } from '@tanstack/react-query'
import { FARMER_FIELDS_BASE } from '@/features/fields/api/fields.queries'
import type { FarmerField } from '@/features/fields/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { getData } from '@/lib/api-client'
import { mockDelay } from '@/lib/mock'
import { listSampleIrrigations } from './mock-data'
import type { FieldIrrigation } from './types'

export const irrigationKeys = {
  all: ['irrigations'] as const,
  season: (farmingSeasonId: string) => [...irrigationKeys.all, 'season', farmingSeasonId] as const,
}

/** Sample irrigations for the season. Fields come from the live list so names match. */
export const fieldIrrigationsQueryOptions = (season: Season) =>
  queryOptions({
    queryKey: irrigationKeys.season(season.id),
    queryFn: async () => {
      const fields = await getData<FarmerField[]>(FARMER_FIELDS_BASE, {
        params: { farmingSeasonId: season.id },
      })
      return mockDelay<FieldIrrigation[]>(listSampleIrrigations(season, fields))
    },
  })
