import { mutationOptions, type QueryClient } from '@tanstack/react-query'
import { deleteData, patchData } from '@/lib/api-client'
import { accessControlKeys } from './access-control.queries'
import type { AdminUser, UpdateUserInput } from './types'

const BASE = '/api/v1/access-control'

export const revokeSessionMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...accessControlKeys.sessions(), 'revoke'],
    mutationFn: (sessionId: string) => deleteData(`${BASE}/sessions/${sessionId}`),
    meta: { successMessage: 'Session revoked', errorMessage: 'Could not revoke the session' },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: accessControlKeys.sessions() }),
  })

export const updateUserMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...accessControlKeys.users(), 'update'],
    mutationFn: ({ userId, changes }: { userId: string; changes: UpdateUserInput }) =>
      patchData<AdminUser>(`${BASE}/users/${userId}`, changes),
    meta: { successMessage: 'User updated', suppressErrorToast: true },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: accessControlKeys.all }),
  })

export const deleteUserMutationOptions = (queryClient: QueryClient) =>
  mutationOptions({
    mutationKey: [...accessControlKeys.users(), 'delete'],
    mutationFn: (userId: string) => deleteData(`${BASE}/users/${userId}`),
    meta: { successMessage: 'User deleted', errorMessage: 'Could not delete the user' },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: accessControlKeys.all }),
  })
