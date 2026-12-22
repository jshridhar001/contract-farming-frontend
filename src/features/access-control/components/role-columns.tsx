import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { Badge } from '@/components/ui/badge'
import { AREA_LABELS } from '@/config/roles'
import { formatNumber } from '@/lib/format'
import type { RoleSummary } from '../api/types'
import { CapabilityMark } from './capability-mark'

const helper = createAppColumnHelper<RoleSummary>()

export const roleColumns = helper.columns([
  helper.accessor('label', {
    header: 'Role',
    cell: ({ row }) => (
      <div className="flex max-w-md flex-col gap-0.5 font-sans whitespace-normal">
        <span className="font-medium">{row.original.label}</span>
        <span className="text-xs text-muted-foreground">{row.original.description}</span>
      </div>
    ),
  }),
  helper.accessor('area', {
    header: 'Works in',
    cell: ({ row }) => (
      <Badge variant="outline" className="font-sans">
        {row.original.isAdmin ? 'Head office' : AREA_LABELS[row.original.area]}
      </Badge>
    ),
  }),
  helper.accessor('userCount', {
    header: 'Users',
    meta: { align: 'end' },
    cell: ({ row }) => (
      <div className="flex flex-col items-end">
        <span>{formatNumber(row.original.userCount)}</span>
        {row.original.bannedCount > 0 && (
          <span className="text-xs text-muted-foreground">
            {formatNumber(row.original.bannedCount)} suspended
          </span>
        )}
      </div>
    ),
  }),
  helper.accessor('canManage', {
    header: 'You can manage',
    cell: ({ row }) => (
      <CapabilityMark allowed={row.original.canManage} label={`Manage ${row.original.label}`} />
    ),
  }),
  helper.accessor('canImpersonate', {
    header: 'You can impersonate',
    cell: ({ row }) => (
      <CapabilityMark
        allowed={row.original.canImpersonate}
        label={`Impersonate ${row.original.label}`}
      />
    ),
  }),
  helper.accessor('canAssign', {
    header: 'You can assign',
    cell: ({ row }) => (
      <CapabilityMark allowed={row.original.canAssign} label={`Assign ${row.original.label}`} />
    ),
  }),
])

export const getRoleRowId = (role: RoleSummary) => role.key
