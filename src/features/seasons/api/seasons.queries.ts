import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import { getData, postData } from '@/lib/api-client'

const BASE = '/api/v1/seasons'

export type Season = {
  id: string
  name: string
  startDate: string
  endDate: string
  isActive: boolean
}

export const seasonKeys = {
  all: ['seasons'] as const,
  list: () => [...seasonKeys.all, 'list'] as const,
}

export const seasonsQueryOptions = () =>
  queryOptions({
    queryKey: seasonKeys.list(),
    queryFn: () => getData<Season[]>(BASE),
    staleTime: 10 * 60_000,
  })

/** `2026-27` -> 2026; `undefined` for anything else. */
export function seasonStartYear(name: string) {
  const match = /^(\d{4})-\d{2}$/.exec(name)
  return match ? Number(match[1]) : undefined
}

export const createSeasonMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...seasonKeys.all, 'create'],
    mutationFn: (startYear: number) => postData<Season>(BASE, { startYear }),
    meta: { successMessage: 'Season created', errorMessage: 'Could not create the season' },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: seasonKeys.all }),
  })
