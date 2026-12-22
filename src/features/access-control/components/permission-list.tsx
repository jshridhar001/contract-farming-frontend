import { Badge } from '@/components/ui/badge'
import type { PermissionStatements } from '../api/types'
import { groupPermissions } from '../lib/permissions'

type PermissionListProps = {
  permissions: PermissionStatements
}

export function PermissionList({ permissions }: PermissionListProps) {
  const groups = groupPermissions(permissions)

  if (groups.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No admin permissions. Works only inside their own area.
      </p>
    )
  }

  return (
    <dl className="flex flex-col gap-3">
      {groups.map((group) => (
        <div key={group.resource} className="flex flex-col gap-1.5">
          <dt className="text-xs font-medium text-muted-foreground">{group.label}</dt>
          <dd className="flex flex-wrap gap-1.5">
            {group.actions.map((action) => (
              <Badge key={action.key} variant="secondary" title={action.description}>
                {action.label}
              </Badge>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}
