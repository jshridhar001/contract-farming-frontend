import { z } from 'zod'
import { ROLES } from '@/config/roles'
import { SESSION_TYPES } from './api/types'

export const ACCESS_CONTROL_TABS = ['users', 'sessions', 'roles'] as const

export type AccessControlTab = (typeof ACCESS_CONTROL_TABS)[number]

/** All keys are optional so `/admin/access-control` links need no search params. */
export const accessControlSearchSchema = z.object({
  tab: z.enum(ACCESS_CONTROL_TABS).optional().catch(undefined),
  page: z.coerce.number().int().min(1).optional().catch(undefined),
  pageSize: z.coerce.number().int().min(1).max(500).optional().catch(undefined),
  role: z.enum(ROLES).optional().catch(undefined),
  type: z.enum(SESSION_TYPES).optional().catch(undefined),
})

export type AccessControlSearch = z.infer<typeof accessControlSearchSchema>

export const editUserSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name'),
  email: z.email('Enter a valid email address'),
  role: z.string(),
  emailVerified: z.boolean(),
})

export type EditUserValues = z.infer<typeof editUserSchema>
