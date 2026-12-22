import { createContext, use } from 'react'
import type { AdminUser } from '../api/types'

export type UserActions = {
  onViewDetails: (user: AdminUser) => void
  onImpersonate: (user: AdminUser) => void
  onEdit: (user: AdminUser) => void
  onDelete: (user: AdminUser) => void
  getImpersonationBlock: (user: AdminUser) => string | null
  getEditBlock: (user: AdminUser) => string | null
  getDeleteBlock: (user: AdminUser) => string | null
}

/** Lets module-scope table columns reach the page's row actions. */
export const UserActionsContext = createContext<UserActions | null>(null)

export function useUserActions(): UserActions {
  const actions = use(UserActionsContext)
  if (!actions) {
    throw new Error('useUserActions must be used inside UserActionsContext')
  }
  return actions
}
