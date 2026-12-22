import { queryOptions } from '@tanstack/react-query'
import { mockDelay } from '@/lib/mock'
import { buildSeedSupplyDashboard } from './mock-data'

export const seedSupplyKeys = {
  all: ['seed-supply'] as const,
  dashboard: (season: string) => [...seedSupplyKeys.all, 'dashboard', season] as const,
}

export const seedSupplyDashboardQueryOptions = (season: string) =>
  queryOptions({
    queryKey: seedSupplyKeys.dashboard(season),
    queryFn: () => mockDelay(buildSeedSupplyDashboard(season)),
  })
