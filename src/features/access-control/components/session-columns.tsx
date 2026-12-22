import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { ROLE_LABELS } from '@/config/roles'
import { formatDateTime } from '@/lib/format'
import type { AdminSession } from '../api/types'
import { describeUserAgent } from '../lib/user-agent'
import { RevokeSessionButton } from './revoke-session-button'
import { SessionBadges } from './session-badges'
import { SessionDevice } from './session-device'
import { UserIdentity } from './user-identity'

const helper = createAppColumnHelper<AdminSession>()

export const sessionColumns = helper.columns([
  helper.accessor((session) => session.user.name, {
    id: 'user',
    header: 'User',
    sortFn: 'text',
    cell: ({ row }) => (
      <div className="flex flex-col gap-1.5">
        <UserIdentity name={row.original.user.name} email={row.original.user.email} />
        <SessionBadges session={row.original} />
      </div>
    ),
  }),
  helper.accessor((session) => (session.user.role ? ROLE_LABELS[session.user.role] : 'No role'), {
    id: 'role',
    header: 'Role',
    sortFn: 'text',
    cell: ({ getValue }) => <span className="font-sans">{getValue()}</span>,
  }),
  helper.accessor((session) => describeUserAgent(session.userAgent), {
    id: 'device',
    header: 'Device',
    sortFn: 'text',
    cell: ({ row }) => (
      <SessionDevice userAgent={row.original.userAgent} ipAddress={row.original.ipAddress} />
    ),
  }),
  helper.accessor('createdAt', {
    header: 'Signed in',
    sortFn: 'basic',
    cell: ({ getValue }) => formatDateTime(getValue()),
  }),
  helper.accessor('expiresAt', {
    header: 'Expires',
    sortFn: 'basic',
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
