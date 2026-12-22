import { Fragment } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { RoleSummary } from '../api/types'
import { collectPermissions, hasPermission } from '../lib/permissions'
import { CapabilityMark } from './capability-mark'

const STICKY_CELL = 'sticky left-0 z-10 bg-background'

export function PermissionMatrix({ roles }: { roles: ReadonlyArray<RoleSummary> }) {
  const groups = collectPermissions(roles)

  if (groups.length === 0) {
    return (
      <p className="rounded-xl p-6 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
        None of these roles has admin permissions.
      </p>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted hover:bg-muted">
            <TableHead className={`${STICKY_CELL} min-w-56 bg-muted px-4`}>Permission</TableHead>
            {roles.map((role) => (
              <TableHead
                key={role.key}
                scope="col"
                className="h-auto min-w-28 px-2 py-3 text-center align-bottom text-xs whitespace-normal"
              >
                {role.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups.map((group) => (
            <Fragment key={group.resource}>
              <TableRow className="bg-muted hover:bg-muted">
                <TableCell className={`${STICKY_CELL} bg-muted px-4 py-2`}>
                  <span className="font-heading text-sm font-medium">{group.label}</span>
                  {group.description && (
                    <span className="block text-xs whitespace-normal text-muted-foreground">
                      {group.description}
                    </span>
                  )}
                </TableCell>
                <TableCell colSpan={roles.length} />
              </TableRow>
              {group.actions.map((action) => (
                <TableRow key={`${group.resource}:${action.key}`}>
                  <TableCell className={`${STICKY_CELL} px-4 py-2.5`}>
                    <span className="font-medium">{action.label}</span>
                    {action.description && (
                      <span className="block text-xs whitespace-normal text-muted-foreground">
                        {action.description}
                      </span>
                    )}
                  </TableCell>
                  {roles.map((role) => (
                    <TableCell key={role.key} className="text-center">
                      <CapabilityMark
                        allowed={hasPermission(role, group.resource, action.key)}
                        label={`${role.label}: ${action.label}`}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
