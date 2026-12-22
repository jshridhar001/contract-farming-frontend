import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { DataTable } from '@/components/shared/data-table/data-table'
import type { RoleSummary } from '../api/types'
import { PermissionMatrix } from './permission-matrix'
import { getRoleRowId, roleColumns } from './role-columns'

function Section({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-base font-medium">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  )
}

export function RolesTab({ roles }: { roles: ReadonlyArray<RoleSummary> }) {
  const areaOnlyRoles = roles.filter((role) =>
    Object.values(role.permissions).every((actions) => actions.length === 0),
  )

  return (
    <div className="flex flex-col gap-8">
      <Section
        title="Roles"
        description="Who holds each role, and what you are allowed to do to accounts with that role."
      >
        <DataTable
          columns={roleColumns}
          data={roles}
          getRowId={getRoleRowId}
          emptyMessage="No roles to show."
        />
      </Section>

      <Section
        title="Permissions by role"
        description="A tick means the role can do that action. Rows are grouped by what the action applies to."
      >
        <PermissionMatrix roles={roles} />
        {areaOnlyRoles.length > 0 && (
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              {areaOnlyRoles.map((role) => role.label).join(', ')}{' '}
              {areaOnlyRoles.length === 1 ? 'has' : 'have'} no admin permissions. They only use
              the screens of their own area, such as dashboards and field work.
            </span>
          </p>
        )}
      </Section>
    </div>
  )
}
