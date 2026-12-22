import { queryOptions } from '@tanstack/react-query'
import { mockDelay } from '@/lib/mock'

export type Season = {
  id: string
  name: string
  startDate: string
  endDate: string
}

const MOCK_SEASONS: Season[] = [
  { id: 's-2026', name: '2026-27', startDate: '2026-07-01', endDate: '2027-06-30' },
  { id: 's-2025', name: '2025-26', startDate: '2025-07-01', endDate: '2026-06-30' },
]

export const seasonKeys = {
  all: ['seasons'] as const,
  list: () => [...seasonKeys.all, 'list'] as const,
}

export const seasonsQueryOptions = () =>
  queryOptions({
    queryKey: seasonKeys.list(),
    queryFn: () => mockDelay(MOCK_SEASONS, 200),
    staleTime: 10 * 60_000,
  })
