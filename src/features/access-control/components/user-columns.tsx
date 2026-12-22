import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { StatusBadge } from '@/components/shared/status-badge'
import { ROLE_LABELS } from '@/config/roles'
import { formatDate } from '@/lib/format'
import type { AdminUser } from '../api/types'
import { getUserStatus } from '../lib/users'
import { UserIdentity } from './user-identity'
import { UserRowActions } from './user-row-actions'

const helper = createAppColumnHelper<AdminUser>()

export const userColumns = helper.columns([
  helper.accessor('name', {
    header: 'User',
    sortFn: 'text',
    cell: ({ row }) => (
      <UserIdentity name={row.original.name} email={row.original.email} image={row.original.image} />
    ),
  }),
  helper.accessor((user) => (user.role ? ROLE_LABELS[user.role] : 'No role'), {
    id: 'role',
    header: 'Role',
    sortFn: 'text',
    cell: ({ getValue }) => <span className="font-sans">{getValue()}</span>,
  }),
  helper.accessor((user) => getUserStatus(user), {
    id: 'status',
    header: 'Status',
    sortFn: 'text',
    cell: ({ getValue }) => <StatusBadge status={getValue()} />,
  }),
  helper.accessor('createdAt', {
    header: 'Joined',
    sortFn: 'basic',
    cell: ({ getValue }) => formatDate(getValue()),
  }),
  helper.display({
    id: 'actions',
    header: () => <span className="sr-only">Actions</span>,
    meta: { align: 'end' },
    cell: ({ row }) => <UserRowActions user={row.original} />,
  }),
])

export const getUserRowId = (user: AdminUser) => user.id
