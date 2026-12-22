export const ROLES = [
  'SUPER_DEVELOPER',
  'MANAGING_DIRECTOR',
  'PROGRAMME_MANAGER',
  'ACCOUNTS_SETTLEMENTS_MANAGER',
  'FIELD_OPERATIONS_MANAGER',
  'ACCOUNTS_SEEDS_SUPPLY_MANAGER',
  'FIELD_OFFICER',
] as const

export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_DEVELOPER: 'Super developer',
  MANAGING_DIRECTOR: 'Managing director',
  PROGRAMME_MANAGER: 'Programme manager',
  ACCOUNTS_SETTLEMENTS_MANAGER: 'Accounts & settlements manager',
  FIELD_OPERATIONS_MANAGER: 'Field operations manager',
  ACCOUNTS_SEEDS_SUPPLY_MANAGER: 'Accounts & seed supply manager',
  FIELD_OFFICER: 'Field officer',
}

export const AREAS = ['admin', 'field-officer', 'seed-supply', 'field-ops', 'settlements'] as const

export type Area = (typeof AREAS)[number]

const ROLE_AREA: Record<Role, Area> = {
  SUPER_DEVELOPER: 'admin',
  MANAGING_DIRECTOR: 'admin',
  PROGRAMME_MANAGER: 'admin',
  ACCOUNTS_SETTLEMENTS_MANAGER: 'settlements',
  FIELD_OPERATIONS_MANAGER: 'field-ops',
  ACCOUNTS_SEEDS_SUPPLY_MANAGER: 'seed-supply',
  FIELD_OFFICER: 'field-officer',
}

export const AREA_LABELS: Record<Area, string> = {
  admin: 'Head office',
  'field-officer': 'Field officer',
  'seed-supply': 'Seed supply',
  'field-ops': 'Field operations',
  settlements: 'Settlements',
}

export const AREA_HOME = {
  admin: '/admin/dashboard',
  'field-officer': '/field-officer/dashboard',
  'seed-supply': '/seed-supply/dashboard',
  'field-ops': '/field-ops/dashboard',
  settlements: '/settlements/dashboard',
} as const satisfies Record<Area, string>

export function getAreaForRole(role: Role): Area {
  return ROLE_AREA[role]
}

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as ReadonlyArray<string>).includes(value)
}
