import { infiniteQueryOptions, keepPreviousData, queryOptions } from '@tanstack/react-query'
import { getData, getPage } from '@/lib/api-client'
import type { ActivityEntry, ActivityFilters, HistoryModule } from './types'

const ACTIVITY_LOG_BASE = '/api/v1/activity-log'

const activityLogKeys = {
  all: ['activity-log'] as const,
  list: (filters: ActivityFilters, page: number) =>
    [...activityLogKeys.all, 'list', filters, page] as const,
  record: (module: HistoryModule, entityId: string) =>
    [...activityLogKeys.all, 'record', module, entityId] as const,
  actors: () => [...activityLogKeys.all, 'actors'] as const,
}

/**
 * Any change in the app adds to the log, so it is never treated as fresh: opening the page or
 * a record's history always asks the server again.
 */
const ALWAYS_STALE = 0

export const activityLogQueryOptions = (filters: ActivityFilters, page: number) =>
  queryOptions({
    queryKey: activityLogKeys.list(filters, page),
    queryFn: () =>
      getPage<ActivityEntry>(ACTIVITY_LOG_BASE, { params: { ...filters, page, pageSize: 25 } }),
    staleTime: ALWAYS_STALE,
    placeholderData: keepPreviousData,
  })

/** One record's changes, newest first. */
export const recordHistoryQueryOptions = (module: HistoryModule, entityId: string) =>
  infiniteQueryOptions({
    queryKey: activityLogKeys.record(module, entityId),
    queryFn: ({ pageParam }) =>
      getPage<ActivityEntry>(ACTIVITY_LOG_BASE, {
        params: { module, entityId, page: pageParam, pageSize: 25 },
      }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination: { page, totalPages } }) =>
      page < totalPages ? page + 1 : undefined,
    staleTime: ALWAYS_STALE,
  })

/** Everyone who has made a recorded change. */
export const activityActorsQueryOptions = () =>
  queryOptions({
    queryKey: activityLogKeys.actors(),
    queryFn: () => getData<Array<{ id: string; name: string }>>(`${ACTIVITY_LOG_BASE}/actors`),
    staleTime: ALWAYS_STALE,
  })
