import { queryOptions } from '@tanstack/react-query'
import { mockDelay } from '@/lib/mock'
import { buildFieldOfficerDashboard } from './mock-data'

export const fieldOfficerKeys = {
  all: ['field-officer'] as const,
  dashboard: (season: string) => [...fieldOfficerKeys.all, 'dashboard', season] as const,
}

export const fieldOfficerDashboardQueryOptions = (season: string) =>
  queryOptions({
    queryKey: fieldOfficerKeys.dashboard(season),
    queryFn: () => mockDelay(buildFieldOfficerDashboard(season)),
  })
