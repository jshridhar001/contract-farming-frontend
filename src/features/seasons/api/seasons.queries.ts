import { mutationOptions, queryOptions, type QueryClient } from '@tanstack/react-query'
import { deleteData, getData, patchData, postData } from '@/lib/api-client'

const BASE = '/api/v1/seasons'

export type Season = {
  id: string
  name: string
  startDate: string
  endDate: string
  isActive: boolean
  updatedAt: string
  /** How much of the season's set-up exists; seasons start empty. */
  varietySeedSizeCount: number
  financeParticularCount: number
  taskScheduleOverrideCount: number
  rosterCount: number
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

/** `2026` -> `2026-27`, matching the names the API creates. */
export function seasonNameFor(startYear: number) {
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, '0')}`
}

/** Seasons run 1 July to 30 June, so January to June still belong to last year's season. */
export function currentSeasonStartYear(today = new Date()) {
  return today.getMonth() >= 6 ? today.getFullYear() : today.getFullYear() - 1
}

const invalidateSeasons = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: seasonKeys.all })

export const createSeasonMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...seasonKeys.all, 'create'],
    mutationFn: (startYear: number) => postData<Season>(BASE, { startYear }),
    meta: { successMessage: 'Season created', errorMessage: 'Could not create the season' },
    onSuccess: () => invalidateSeasons(queryClient),
  })

export const setSeasonActiveMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...seasonKeys.all, 'set-active'],
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      patchData<Season>(`${BASE}/${id}/${isActive ? 'reactivate' : 'deactivate'}`, {}),
    meta: { errorMessage: 'Could not change the status' },
    onSuccess: () => invalidateSeasons(queryClient),
  })

export const deleteSeasonMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...seasonKeys.all, 'delete'],
    mutationFn: (id: string) => deleteData(`${BASE}/${id}`),
    meta: { successMessage: 'Season deleted', suppressErrorToast: true },
    onSuccess: () => invalidateSeasons(queryClient),
  })
