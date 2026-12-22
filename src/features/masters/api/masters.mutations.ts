import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { deleteData, patchData, postData, putData } from '@/lib/api-client'
import { MASTERS_BASE, masterKeys } from './masters.queries'
import type { MasterRecord, MasterResourceKey, TaskScheduleSetting } from './types'

/** Names and statuses show up in other masters' lists and pickers, so refresh them all. */
const invalidateMasters = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({ queryKey: masterKeys.all })

export const createMasterMutationOptions = (
  queryClient: QueryClient,
  resource: MasterResourceKey,
  label: string,
) =>
  mutationOptions({
    mutationKey: [...masterKeys.resource(resource), 'create'],
    mutationFn: (body: Record<string, unknown>) =>
      postData<MasterRecord>(`${MASTERS_BASE}/${resource}`, body),
    meta: { successMessage: `${label} added`, suppressErrorToast: true },
    onSuccess: () => invalidateMasters(queryClient),
  })

export const updateMasterMutationOptions = (
  queryClient: QueryClient,
  resource: MasterResourceKey,
  label: string,
) =>
  mutationOptions({
    mutationKey: [...masterKeys.resource(resource), 'update'],
    mutationFn: ({ id, changes }: { id: string; changes: Record<string, unknown> }) =>
      patchData<MasterRecord>(`${MASTERS_BASE}/${resource}/${id}`, changes),
    meta: { successMessage: `${label} updated`, suppressErrorToast: true },
    onSuccess: () => invalidateMasters(queryClient),
  })

export const setMasterActiveMutationOptions = (
  queryClient: QueryClient,
  resource: MasterResourceKey,
) =>
  mutationOptions({
    mutationKey: [...masterKeys.resource(resource), 'set-active'],
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      patchData<MasterRecord>(
        `${MASTERS_BASE}/${resource}/${id}/${isActive ? 'reactivate' : 'deactivate'}`,
        {},
      ),
    meta: { errorMessage: 'Could not change the status' },
    onSuccess: () => invalidateMasters(queryClient),
  })

export const deleteMasterMutationOptions = (
  queryClient: QueryClient,
  resource: MasterResourceKey,
  label: string,
) =>
  mutationOptions({
    mutationKey: [...masterKeys.resource(resource), 'delete'],
    mutationFn: (id: string) => deleteData(`${MASTERS_BASE}/${resource}/${id}`),
    meta: { successMessage: `${label} deleted`, suppressErrorToast: true },
    onSuccess: () => invalidateMasters(queryClient),
  })

export const upsertTaskScheduleMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...masterKeys.all, 'task-schedule-settings', 'upsert'],
    mutationFn: (body: { farmingSeasonId: string; key: string; days: number }) =>
      putData<TaskScheduleSetting>(`${MASTERS_BASE}/task-schedule-settings`, body),
    meta: { successMessage: 'Task schedule saved', suppressErrorToast: true },
    onSuccess: (_data, body) =>
      queryClient.invalidateQueries({ queryKey: masterKeys.taskSchedules(body.farmingSeasonId) }),
  })

export const deleteTaskScheduleMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...masterKeys.all, 'task-schedule-settings', 'delete'],
    mutationFn: ({ farmingSeasonId, key }: { farmingSeasonId: string; key: string }) =>
      deleteData(
        `${MASTERS_BASE}/task-schedule-settings/${farmingSeasonId}/${encodeURIComponent(key)}`,
      ),
    meta: {
      successMessage: 'Override removed',
      errorMessage: 'Could not remove the override',
    },
    onSuccess: (_data, { farmingSeasonId }) =>
      queryClient.invalidateQueries({ queryKey: masterKeys.taskSchedules(farmingSeasonId) }),
  })
