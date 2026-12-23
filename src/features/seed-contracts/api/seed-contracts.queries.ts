import { queryOptions } from '@tanstack/react-query'
import { getData } from '@/lib/api-client'
import type { SeedContract } from './types'

export const SEED_CONTRACTS_BASE = '/api/v1/seed-contracts'

export const seedContractKeys = {
  all: ['seed-contracts'] as const,
  season: (farmingSeasonId: string) => [...seedContractKeys.all, farmingSeasonId] as const,
}

/** Every acre and bag contract of the season, newest contract date first. */
export const seedContractsQueryOptions = (farmingSeasonId: string) =>
  queryOptions({
    queryKey: seedContractKeys.season(farmingSeasonId),
    queryFn: () => getData<SeedContract[]>(SEED_CONTRACTS_BASE, { params: { farmingSeasonId } }),
    staleTime: 30_000,
  })
