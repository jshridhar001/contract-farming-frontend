import { queryOptions } from '@tanstack/react-query'
import { mockDelay } from '@/lib/mock'
import { buildFieldOpsDashboard } from './mock-data'

export const fieldOpsKeys = {
  all: ['field-ops'] as const,
  dashboard: (season: string) => [...fieldOpsKeys.all, 'dashboard', season] as const,
}

export const fieldOpsDashboardQueryOptions = (season: string) =>
  queryOptions({
    queryKey: fieldOpsKeys.dashboard(season),
    queryFn: () => mockDelay(buildFieldOpsDashboard(season)),
  })
