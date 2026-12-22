import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { getData, getPaginated } from '@/lib/api-client'
import type {
  MasterListFilters,
  MasterOption,
  MasterParams,
  MasterResourceKey,
  TaskScheduleSetting,
} from './types'

export const MASTERS_BASE = '/api/v1/masters'

export const MASTERS_PAGE_SIZE = 10

export const DEFAULT_MASTER_FILTERS: MasterListFilters = {
  page: 1,
  pageSize: MASTERS_PAGE_SIZE,
  q: '',
  status: 'all',
  params: {},
}

export const masterKeys = {
  all: ['masters'] as const,
  resource: (resource: MasterResourceKey) => [...masterKeys.all, resource] as const,
  list: (resource: MasterResourceKey, filters: MasterListFilters) =>
    [...masterKeys.resource(resource), 'list', filters] as const,
  options: (resource: MasterResourceKey, params: MasterParams) =>
    [...masterKeys.resource(resource), 'options', params] as const,
  taskSchedules: (farmingSeasonId: string) =>
    [...masterKeys.all, 'task-schedule-settings', farmingSeasonId] as const,
}

export const masterListQueryOptions = <TRow>(
  resource: MasterResourceKey,
  filters: MasterListFilters,
) =>
  queryOptions({
    queryKey: masterKeys.list(resource, filters),
    queryFn: () =>
      getPaginated<TRow>(`${MASTERS_BASE}/${resource}`, {
        params: {
          page: filters.page,
          pageSize: filters.pageSize,
          q: filters.q || undefined,
          status: filters.status,
          ...filters.params,
        },
      }),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })

export const masterOptionsQueryOptions = (resource: MasterResourceKey, params: MasterParams = {}) =>
  queryOptions({
    queryKey: masterKeys.options(resource, params),
    queryFn: () => getData<MasterOption[]>(`${MASTERS_BASE}/${resource}/options`, { params }),
    staleTime: 60_000,
  })

export const taskSchedulesQueryOptions = (farmingSeasonId: string) =>
  queryOptions({
    queryKey: masterKeys.taskSchedules(farmingSeasonId),
    queryFn: () =>
      getData<TaskScheduleSetting[]>(`${MASTERS_BASE}/task-schedule-settings`, {
        params: { farmingSeasonId },
      }),
    staleTime: 30_000,
  })
