import type { Role } from '@/config/roles'

export type SessionUser = {
  id: string
  name: string
  email: string
  image: string | null
  role: Role
  /** Id of the admin acting as this user, set only inside an impersonation session. */
  impersonatedBy: string | null
}
