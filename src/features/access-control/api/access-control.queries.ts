import { queryOptions } from '@tanstack/react-query'
import { getData } from '@/lib/api-client'
import type { AdminSession, AdminUser, RoleSummary } from './types'

const BASE = '/api/v1/access-control'

export const accessControlKeys = {
  all: ['access-control'] as const,
  users: () => [...accessControlKeys.all, 'users'] as const,
  roles: () => [...accessControlKeys.all, 'roles'] as const,
  sessions: () => [...accessControlKeys.all, 'sessions'] as const,
  sessionList: () => [...accessControlKeys.sessions(), 'list'] as const,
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

export const sessionsQueryOptions = () =>
  queryOptions({
    queryKey: accessControlKeys.sessionList(),
    queryFn: () => getData<AdminSession[]>(`${BASE}/sessions`),
    staleTime: 15_000,
  })

export const userSessionsQueryOptions = (userId: string) =>
  queryOptions({
    queryKey: accessControlKeys.userSessions(userId),
    queryFn: () => getData<AdminSession[]>(`${BASE}/users/${userId}/sessions`),
    staleTime: 15_000,
  })
