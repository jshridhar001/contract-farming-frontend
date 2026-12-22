import { redirect } from '@tanstack/react-router'
import { getAreaForRole, type Area } from '@/config/roles'
import type { SessionUser } from '@/stores/session-store'

/** Sends users whose role does not belong to `area` back to their own area via `/dashboard`. */
export function requireArea(session: SessionUser, area: Area) {
  if (getAreaForRole(session.role) !== area) {
    throw redirect({ to: '/dashboard' })
  }
}
