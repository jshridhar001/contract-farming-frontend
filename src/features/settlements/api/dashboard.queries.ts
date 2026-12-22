import { queryOptions } from '@tanstack/react-query'
import { mockDelay } from '@/lib/mock'
import { buildSettlementsDashboard } from './mock-data'

export const settlementsKeys = {
  all: ['settlements'] as const,
  dashboard: (season: string) => [...settlementsKeys.all, 'dashboard', season] as const,
}

export const settlementsDashboardQueryOptions = (season: string) =>
  queryOptions({
    queryKey: settlementsKeys.dashboard(season),
    queryFn: () => mockDelay(buildSettlementsDashboard(season)),
  })
