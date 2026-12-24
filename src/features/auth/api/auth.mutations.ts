import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client'
import { mockDelay } from '@/lib/mock'
import { clearRememberedViews } from '@/stores/view-state-store'
import type { SessionUser } from '../types'
import type { ForgotPasswordValues, LoginValues } from '../schemas'
import { authKeys, fetchSession } from './auth.queries'

async function loadNewSession(): Promise<SessionUser> {
  const user = await fetchSession({ fresh: true })
  if (!user) {
    throw new Error('Your session could not be started. Please try again.')
  }
  return user
}

async function signIn({ email, password }: LoginValues): Promise<SessionUser> {
  await api.post('/api/auth/sign-in/email', { email, password })
  return loadNewSession()
}

async function signOut(): Promise<null> {
  await api.post('/api/auth/sign-out', {})
  return null
}

async function impersonateUser(userId: string): Promise<SessionUser> {
  await api.post('/api/auth/admin/impersonate-user', { userId })
  return loadNewSession()
}

async function stopImpersonating(): Promise<SessionUser> {
  await api.post('/api/auth/admin/stop-impersonating', {})
  return loadNewSession()
}

async function requestPasswordReset({ email }: ForgotPasswordValues): Promise<{ email: string }> {
  return mockDelay({ email }, 700)
}

/** Stores the new session and drops the cached queries and filters of the previous one. */
function replaceSession(queryClient: QueryClient, user: SessionUser | null) {
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== authKeys.all[0] })
  queryClient.setQueryData(authKeys.session(), user)
  clearRememberedViews()
}

export const signInMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...authKeys.all, 'sign-in'],
    mutationFn: signIn,
    meta: { suppressErrorToast: true },
    onSuccess: (user) => replaceSession(queryClient, user),
  })

export const signOutMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...authKeys.all, 'sign-out'],
    mutationFn: signOut,
    meta: { successMessage: 'You have been signed out' },
    onSuccess: () => replaceSession(queryClient, null),
  })

export const impersonateUserMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...authKeys.all, 'impersonate'],
    mutationFn: impersonateUser,
    meta: { errorMessage: 'Could not impersonate this user' },
    onSuccess: (user) => replaceSession(queryClient, user),
  })

export const stopImpersonatingMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...authKeys.all, 'stop-impersonating'],
    mutationFn: stopImpersonating,
    meta: { errorMessage: 'Could not stop impersonating' },
    onSuccess: (user) => replaceSession(queryClient, user),
  })

export const requestPasswordResetMutationOptions = () =>
  mutationOptions({
    mutationKey: [...authKeys.all, 'request-password-reset'],
    mutationFn: requestPasswordReset,
  })
