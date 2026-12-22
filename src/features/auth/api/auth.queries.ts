import { queryOptions } from '@tanstack/react-query'
import { isRole } from '@/config/roles'
import { api } from '@/lib/api-client'
import type { SessionUser } from '../types'

export const authKeys = {
  all: ['auth'] as const,
  session: () => [...authKeys.all, 'session'] as const,
}

type GetSessionResponse = {
  session: { id: string; impersonatedBy?: string | null }
  user: {
    id: string
    name: string
    email: string
    image?: string | null
    role?: string | null
  }
} | null

/** `fresh` skips Better Auth's 5-minute cookie cache; use it right after the session changed. */
export async function fetchSession({ fresh = false } = {}): Promise<SessionUser | null> {
  const { data } = await api.get<GetSessionResponse>('/api/auth/get-session', {
    params: fresh ? { disableCookieCache: true } : undefined,
  })
  if (!data?.user) return null

  const { user, session } = data
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    role: isRole(user.role) ? user.role : 'FIELD_OFFICER',
    impersonatedBy: session.impersonatedBy ?? null,
  }
}

export const sessionQueryOptions = () =>
  queryOptions({
    queryKey: authKeys.session(),
    queryFn: () => fetchSession(),
    staleTime: 5 * 60_000,
  })
