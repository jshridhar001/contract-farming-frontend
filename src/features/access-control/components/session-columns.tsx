import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { ROLE_LABELS } from '@/config/roles'
import { formatDateTime } from '@/lib/format'
import type { AdminSession } from '../api/types'
import { RevokeSessionButton } from './revoke-session-button'
import { SessionBadges } from './session-badges'
import { SessionDevice } from './session-device'
import { UserIdentity } from './user-identity'

const helper = createAppColumnHelper<AdminSession>()

export const sessionColumns = helper.columns([
  helper.display({
    id: 'user',
    header: 'User',
    cell: ({ row }) => (
      <div className="flex flex-col gap-1.5">
        <UserIdentity name={row.original.user.name} email={row.original.user.email} />
        <SessionBadges session={row.original} />
      </div>
    ),
  }),
  helper.display({
    id: 'role',
    header: 'Role',
    cell: ({ row }) => (
      <span className="font-sans">
        {row.original.user.role ? ROLE_LABELS[row.original.user.role] : 'No role'}
      </span>
    ),
  }),
  helper.display({
    id: 'device',
    header: 'Device',
    cell: ({ row }) => (
      <SessionDevice userAgent={row.original.userAgent} ipAddress={row.original.ipAddress} />
    ),
  }),
  helper.accessor('createdAt', {
    header: 'Signed in',
    enableSorting: false,
    cell: ({ getValue }) => formatDateTime(getValue()),
  }),
  helper.accessor('expiresAt', {
    header: 'Expires',
    enableSorting: false,
    cell: ({ getValue }) => formatDateTime(getValue()),
  }),
  helper.display({
    id: 'actions',
    header: () => <span className="sr-only">Actions</span>,
    meta: { align: 'end' },
    cell: ({ row }) => (row.original.canRevoke ? <RevokeSessionButton session={row.original} /> : null),
  }),
])

export const getSessionRowId = (session: AdminSession) => session.id
