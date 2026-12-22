import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { getData, getPaginated } from '@/lib/api-client'
import type { AdminSession, AdminUser, RoleSummary, SessionFilters } from './types'

const BASE = '/api/v1/access-control'

export const SESSIONS_PAGE_SIZE = 10

/** `GET /sessions` caps `pageSize` at 100. */
export const SESSIONS_PAGE_SIZE_OPTIONS = [10, 50, 100] as const

export const accessControlKeys = {
  all: ['access-control'] as const,
  users: () => [...accessControlKeys.all, 'users'] as const,
  roles: () => [...accessControlKeys.all, 'roles'] as const,
  sessions: () => [...accessControlKeys.all, 'sessions'] as const,
  sessionList: (filters: SessionFilters) => [...accessControlKeys.sessions(), 'list', filters] as const,
  userSessions: (userId: string) => [...accessControlKeys.sessions(), 'user', userId] as const,
}

export const usersQueryOptions = () =>
  queryOptions({
    queryKey: accessControlKeys.users(),
    queryFn: () => getData<AdminUser[]>(`${BASE}/users`),
  })

export const rolesQueryOptions = () =>
  queryOptions({
    queryKey: accessControlKeys.roles(),
    queryFn: () => getData<RoleSummary[]>(`${BASE}/roles`),
  })

export const sessionsQueryOptions = (filters: SessionFilters) =>
  queryOptions({
    queryKey: accessControlKeys.sessionList(filters),
    queryFn: () =>
      getPaginated<AdminSession>(`${BASE}/sessions`, {
        params: {
          page: filters.page,
          pageSize: filters.pageSize,
          role: filters.role,
          impersonated: filters.type === 'all' ? undefined : filters.type === 'impersonation',
        },
      }),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  })

export const userSessionsQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: accessControlKeys.userSessions(userId),
    queryFn: () =>
      getPaginated<AdminSession>(`${BASE}/users/${userId}/sessions`, {
        params: { pageSize: 100 },
      }),
    staleTime: 15_000,
  })
