import { queryOptions } from '@tanstack/react-query'
import { mockDelay } from '@/lib/mock'
import { buildAdminDashboard } from './mock-data'

export const adminKeys = {
  all: ['admin'] as const,
  dashboard: (season: string) => [...adminKeys.all, 'dashboard', season] as const,
}

export const adminDashboardQueryOptions = (season: string) =>
  queryOptions({
    queryKey: adminKeys.dashboard(season),
    queryFn: () => mockDelay(buildAdminDashboard(season)),
  })
