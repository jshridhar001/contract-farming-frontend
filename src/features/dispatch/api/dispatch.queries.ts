import { queryOptions } from '@tanstack/react-query'
import { getData } from '@/lib/api-client'
import type { SeedDispatch } from './types'

export const SEED_DISPATCHES_BASE = '/api/v1/seed-dispatches'

export const dispatchKeys = {
  all: ['seed-dispatches'] as const,
  season: (farmingSeasonId: string) => [...dispatchKeys.all, farmingSeasonId] as const,
}

/** Every truck of a season with its lines, newest first. */
export const seedDispatchesQueryOptions = (farmingSeasonId: string) =>
  queryOptions({
    queryKey: dispatchKeys.season(farmingSeasonId),
    queryFn: () =>
      getData<SeedDispatch[]>(SEED_DISPATCHES_BASE, { params: { farmingSeasonId } }),
  })
