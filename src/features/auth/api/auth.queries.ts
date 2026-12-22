import { queryOptions } from '@tanstack/react-query'
import { useSessionStore, type SessionUser } from '@/stores/session-store'

export const authKeys = {
  all: ['auth'] as const,
  session: () => [...authKeys.all, 'session'] as const,
}

async function fetchSession(): Promise<SessionUser | null> {
  return useSessionStore.getState().user
}

export const sessionQueryOptions = () =>
  queryOptions({
    queryKey: authKeys.session(),
    queryFn: fetchSession,
    staleTime: 5 * 60_000,
  })
