import { queryOptions } from '@tanstack/react-query'
import { getData } from '@/lib/api-client'
import type { SeedRequisition } from './types'

export const SEED_REQUISITIONS_BASE = '/api/v1/seed-requisitions'

export const seedRequisitionKeys = {
  all: ['seed-requisitions'] as const,
  season: (farmingSeasonId: string) => [...seedRequisitionKeys.all, farmingSeasonId] as const,
}

/** Every acre and bag requisition of a season. */
export const seedRequisitionsQueryOptions = (farmingSeasonId: string) =>
  queryOptions({
    queryKey: seedRequisitionKeys.season(farmingSeasonId),
    queryFn: () =>
      getData<SeedRequisition[]>(SEED_REQUISITIONS_BASE, { params: { farmingSeasonId } }),
  })
