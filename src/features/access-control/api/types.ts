import type { Area, Role } from '@/config/roles'

export type AdminUser = {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
  role: Role | null
  banned: boolean | null
  banReason: string | null
  banExpires: string | null
  createdAt: string
  updatedAt: string
}

type SessionPerson = {
  id: string
  name: string
  email: string
}

export type AdminSession = {
  id: string
  createdAt: string
  updatedAt: string
  expiresAt: string
  ipAddress: string | null
  userAgent: string | null
  user: SessionPerson & { role: Role | null }
  impersonator: SessionPerson | null
  /** The session making this request. */
  isCurrent: boolean
  isImpersonation: boolean
  canRevoke: boolean
}

/** Resource -> allowed actions, e.g. `{ user: ['list', 'ban'] }`. */
export type PermissionStatements = Record<string, ReadonlyArray<string>>

export type RoleSummary = {
  key: Role
  label: string
  area: Area
  description: string
  isAdmin: boolean
  permissions: PermissionStatements
  /** Capabilities of the signed-in user over accounts holding this role. */
  canAssign: boolean
  canManage: boolean
  canImpersonate: boolean
  userCount: number
  bannedCount: number
}

/** Roles the `PATCH /users/:id` endpoint accepts. Admin roles above programme manager are excluded. */
export const EDITABLE_ROLES = [
  'PROGRAMME_MANAGER',
  'ACCOUNTS_SETTLEMENTS_MANAGER',
  'FIELD_OPERATIONS_MANAGER',
  'ACCOUNTS_SEEDS_SUPPLY_MANAGER',
  'FIELD_OFFICER',
] as const satisfies ReadonlyArray<Role>

export type EditableRole = (typeof EDITABLE_ROLES)[number]

export type UpdateUserInput = {
  name?: string
  email?: string
  role?: EditableRole
  emailVerified?: boolean
}

export const SESSION_TYPES = ['all', 'regular', 'impersonation'] as const

export type SessionType = (typeof SESSION_TYPES)[number]

export type SessionFilters = {
  page: number
  pageSize: number
  role?: Role
  type: SessionType
}
