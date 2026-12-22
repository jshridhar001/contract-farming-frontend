import { queryOptions } from '@tanstack/react-query'
import { getData } from '@/lib/api-client'
import type { MasterOption, MasterParams, MasterResourceKey, TaskScheduleSetting } from './types'

export const MASTERS_BASE = '/api/v1/masters'

export const masterKeys = {
  all: ['masters'] as const,
  resource: (resource: MasterResourceKey) => [...masterKeys.all, resource] as const,
  list: (resource: MasterResourceKey, params: MasterParams) =>
    [...masterKeys.resource(resource), 'list', params] as const,
  options: (resource: MasterResourceKey, params: MasterParams) =>
    [...masterKeys.resource(resource), 'options', params] as const,
  taskSchedules: (farmingSeasonId: string) =>
    [...masterKeys.all, 'task-schedule-settings', farmingSeasonId] as const,
}

/** Every record of a master; `params` only scopes season settings (`farmingSeasonId`). */
export const masterListQueryOptions = <TRow>(resource: MasterResourceKey, params: MasterParams = {}) =>
  queryOptions({
    queryKey: masterKeys.list(resource, params),
    queryFn: () => getData<TRow[]>(`${MASTERS_BASE}/${resource}`, { params }),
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
