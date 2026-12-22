import { StatusBadge } from '@/components/shared/status-badge'
import type { AdminSession } from '../api/types'

export function SessionBadges({ session }: { session: AdminSession }) {
  if (!session.isCurrent && !session.impersonator) return null
  return (
    <div className="flex flex-wrap gap-1.5">
      {session.isCurrent && <StatusBadge status="CURRENT" label="This device" />}
      {session.impersonator && (
        <StatusBadge status="IMPERSONATED" label={`Impersonated by ${session.impersonator.name}`} />
      )}
    </div>
  )
}
