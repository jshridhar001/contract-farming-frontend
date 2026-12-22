import type { PermissionStatements, RoleSummary } from '../api/types'

type Meta = { label: string; description?: string }

const RESOURCES: Record<string, Meta> = {
  user: { label: 'Staff accounts', description: 'Managing the people who use this system' },
  session: { label: 'Sign-in sessions', description: 'Devices people are currently signed in on' },
  module: { label: 'Programme data', description: 'Records across the contract farming modules' },
}

const ACTIONS: Record<string, Meta> = {
  'user:list': { label: 'View staff list', description: 'See every staff account' },
  'user:get': { label: 'View account details', description: 'Open a single account' },
  'user:create': { label: 'Add staff', description: 'Create new accounts' },
  'user:update': { label: 'Edit accounts', description: 'Change name and other details' },
  'user:set-email': { label: 'Change email', description: "Update someone's sign-in email" },
  'user:set-phone': { label: 'Change phone', description: "Update someone's phone number" },
  'user:set-role': { label: 'Change roles', description: 'Move someone to a different role' },
  'user:set-password': { label: 'Reset passwords', description: 'Set a new password for someone' },
  'user:ban': { label: 'Suspend accounts', description: 'Block or allow sign-in' },
  'user:delete': { label: 'Delete accounts', description: 'Permanently remove an account' },
  'user:impersonate': { label: 'Impersonate staff', description: 'View the app as a staff member' },
  'user:impersonate-admins': {
    label: 'Impersonate head office',
    description: 'View the app as another head office user',
  },
  'session:list': { label: 'View sessions', description: 'See where people are signed in' },
  'session:revoke': { label: 'Sign people out', description: 'End a session on a device' },
  'session:delete': { label: 'Clear all sessions', description: 'Sign someone out everywhere' },
  'module:read': { label: 'View records' },
  'module:create': { label: 'Create records' },
  'module:update': { label: 'Edit records' },
  'module:delete': { label: 'Delete records' },
  'module:assign_rights': { label: 'Assign rights', description: 'Grant module access to others' },
}

const RESOURCE_ORDER = ['user', 'session', 'module']

function sentenceCase(value: string) {
  const text = value.replaceAll(/[-_]+/g, ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function describeResource(resource: string): Meta {
  return RESOURCES[resource] ?? { label: sentenceCase(resource) }
}

export function describeAction(resource: string, action: string): Meta {
  return ACTIONS[`${resource}:${action}`] ?? { label: sentenceCase(action) }
}

function byResourceOrder(a: string, b: string) {
  const rank = (resource: string) => {
    const index = RESOURCE_ORDER.indexOf(resource)
    return index === -1 ? RESOURCE_ORDER.length : index
  }
  return rank(a) - rank(b)
}

export type PermissionGroup = {
  resource: string
  label: string
  description?: string
  actions: Array<{ key: string; label: string; description?: string }>
}

/** Turns `{ user: ['set-role'] }` into display groups, dropping resources with no actions. */
export function groupPermissions(statements: PermissionStatements): PermissionGroup[] {
  return Object.entries(statements)
    .filter(([, actions]) => actions.length > 0)
    .sort(([a], [b]) => byResourceOrder(a, b))
    .map(([resource, actions]) => ({
      resource,
      ...describeResource(resource),
      actions: actions.map((action) => ({ key: action, ...describeAction(resource, action) })),
    }))
}

/** Every permission held by at least one role, grouped by resource, in a stable order. */
export function collectPermissions(roles: ReadonlyArray<RoleSummary>): PermissionGroup[] {
  const union = new Map<string, Set<string>>()
  for (const role of roles) {
    for (const [resource, actions] of Object.entries(role.permissions)) {
      const set = union.get(resource) ?? new Set<string>()
      for (const action of actions) set.add(action)
      union.set(resource, set)
    }
  }

  const statements = Object.fromEntries(
    [...union].map(([resource, actions]) => {
      const ordered = Object.keys(ACTIONS)
        .filter((key) => key.startsWith(`${resource}:`))
        .map((key) => key.slice(resource.length + 1))
      const known = ordered.filter((action) => actions.has(action))
      const unknown = [...actions].filter((action) => !ordered.includes(action))
      return [resource, [...known, ...unknown]]
    }),
  )
  return groupPermissions(statements)
}

export function hasPermission(role: RoleSummary, resource: string, action: string) {
  return role.permissions[resource]?.includes(action) ?? false
}
