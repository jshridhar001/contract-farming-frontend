import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import type { Role } from '@/config/roles'
import { mockDelay } from '@/lib/mock'
import { useSessionStore, type SessionUser } from '@/stores/session-store'
import { authKeys } from './auth.queries'
import type { ForgotPasswordValues, LoginValues } from '../schemas'

function nameFromEmail(email: string) {
  const local = email.split('@')[0] ?? email
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

async function signIn({ email }: LoginValues): Promise<SessionUser> {
  const user: SessionUser = {
    id: 'mock-user',
    name: nameFromEmail(email) || 'Bhatti User',
    email,
    role: 'PROGRAMME_MANAGER',
  }
  return mockDelay(user, 700)
}

async function signOut(): Promise<null> {
  return mockDelay(null, 200)
}

async function requestPasswordReset({ email }: ForgotPasswordValues): Promise<{ email: string }> {
  return mockDelay({ email }, 700)
}

function writeSession(queryClient: QueryClient, user: SessionUser | null) {
  useSessionStore.getState().setUser(user)
  queryClient.setQueryData(authKeys.session(), user)
}

export const signInMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...authKeys.all, 'sign-in'],
    mutationFn: signIn,
    onSuccess: (user) => writeSession(queryClient, user),
  })

export const signOutMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...authKeys.all, 'sign-out'],
    mutationFn: signOut,
    onSuccess: () => {
      writeSession(queryClient, null)
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== authKeys.all[0] })
    },
  })

export const requestPasswordResetMutationOptions = () =>
  mutationOptions({
    mutationKey: [...authKeys.all, 'request-password-reset'],
    mutationFn: requestPasswordReset,
  })

/** Dev-only: switch the mock user's role to preview another area. */
export function switchMockRole(queryClient: QueryClient, role: Role) {
  const { user } = useSessionStore.getState()
  if (!user) return
  writeSession(queryClient, { ...user, role })
}
