import { queryOptions } from '@tanstack/react-query'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { getData } from '@/lib/api-client'
import type { FieldIrrigation } from './types'

export const FIELD_IRRIGATIONS_BASE = '/api/v1/field-irrigations'

export const irrigationKeys = {
  all: ['irrigations'] as const,
  season: (farmingSeasonId: string) => [...irrigationKeys.all, 'season', farmingSeasonId] as const,
}

export const fieldIrrigationsQueryOptions = (season: Season) =>
  queryOptions({
    queryKey: irrigationKeys.season(season.id),
    queryFn: () =>
      getData<FieldIrrigation[]>(FIELD_IRRIGATIONS_BASE, {
        params: { farmingSeasonId: season.id },
      }),
  })
