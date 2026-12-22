import type { Status } from '@/components/shared/status-badge'
import { EDITABLE_ROLES, type AdminUser, type EditableRole, type RoleSummary } from '../api/types'

export type RolesByKey = ReadonlyMap<string, RoleSummary>

export function indexRoles(roles: ReadonlyArray<RoleSummary>): RolesByKey {
  return new Map(roles.map((role) => [role.key, role]))
}

/** Options for the role filter dropdowns; the super developer account is never listed. */
export function getRoleFilterItems(roles: ReadonlyArray<RoleSummary>, allValue: string) {
  return [
    { value: allValue, label: 'All roles' },
    ...roles
      .filter((role) => role.key !== 'SUPER_DEVELOPER')
      .map((role) => ({ value: role.key, label: role.label })),
  ]
}

export function getUserStatus(user: AdminUser): Extract<Status, 'ACTIVE' | 'SUSPENDED' | 'UNVERIFIED'> {
  if (user.banned) return 'SUSPENDED'
  if (!user.emailVerified) return 'UNVERIFIED'
  return 'ACTIVE'
}

/** Why the signed-in user cannot impersonate `user`, or `null` when they can. */
export function getImpersonationBlock(
  user: AdminUser,
  roles: RolesByKey,
  currentUserId: string,
): string | null {
  if (user.id === currentUserId) return 'This is your own account'
  if (user.banned) return 'Suspended accounts cannot be impersonated'
  const role = user.role ? roles.get(user.role) : undefined
  if (!role?.canImpersonate) return 'Your role cannot impersonate this account'
  return null
}

/** Why the signed-in user cannot edit `user`, or `null` when they can. */
export function getEditBlock(user: AdminUser, roles: RolesByKey, currentUserId: string) {
  if (user.id === currentUserId) return null
  const role = user.role ? roles.get(user.role) : undefined
  if (!role?.canManage) return 'Your role cannot edit this account'
  return null
}

/** Why the signed-in user cannot delete `user`, or `null` when they can. */
export function getDeleteBlock(user: AdminUser, roles: RolesByKey, currentUserId: string) {
  if (user.id === currentUserId) return 'You cannot delete your own account'
  const role = user.role ? roles.get(user.role) : undefined
  if (!role?.canManage) return 'Your role cannot delete this account'
  return null
}

export function isEditableRole(role: string | null): role is EditableRole {
  return EDITABLE_ROLES.some((editable) => editable === role)
}

/** Roles the signed-in user may move `user` into, or `null` when the role is locked. */
export function getRoleOptions(user: AdminUser, roles: RolesByKey, currentUserId: string) {
  if (user.id === currentUserId || !isEditableRole(user.role)) return null
  const options = EDITABLE_ROLES.flatMap((key) => {
    const role = roles.get(key)
    return role?.canAssign ? [{ value: key, label: role.label }] : []
  })
  return options.some((option) => option.value === user.role) ? options : null
}

/** Whether the signed-in user may see and revoke this user's sessions. */
export function canViewSessions(user: AdminUser, roles: RolesByKey, currentUserId: string) {
  if (user.id === currentUserId) return true
  const role = user.role ? roles.get(user.role) : undefined
  return role?.canManage ?? false
}
