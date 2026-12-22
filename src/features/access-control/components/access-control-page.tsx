import { useState } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { KeyRound, MonitorSmartphone, Users } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  SESSIONS_PAGE_SIZE,
  rolesQueryOptions,
  usersQueryOptions,
} from '../api/access-control.queries'
import type { AdminUser } from '../api/types'
import { getDeleteBlock, getEditBlock, getImpersonationBlock, indexRoles } from '../lib/users'
import { ACCESS_CONTROL_TABS, type AccessControlSearch, type AccessControlTab } from '../schemas'
import { DeleteUserDialog } from './delete-user-dialog'
import { EditUserDialog } from './edit-user-dialog'
import { ImpersonateDialog } from './impersonate-dialog'
import { SessionsTab } from './sessions-tab'
import { UserActionsContext, type UserActions } from './user-actions-context'
import { UserDetailsSheet } from './user-details-sheet'
import { UsersTab } from './users-tab'

type AccessControlPageProps = {
  search: AccessControlSearch
  currentUserId: string
  onSearchChange: (next: Partial<AccessControlSearch>) => void
}

function isTab(value: unknown): value is AccessControlTab {
  return ACCESS_CONTROL_TABS.some((tab) => tab === value)
}

export function AccessControlPage({ search, currentUserId, onSearchChange }: AccessControlPageProps) {
  const { data: users } = useSuspenseQuery(usersQueryOptions())
  const { data: roles } = useSuspenseQuery(rolesQueryOptions())
  const [detailsUserId, setDetailsUserId] = useState<string | null>(null)
  const [editTarget, setEditTarget] = useState<AdminUser | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null)
  const [impersonateTarget, setImpersonateTarget] = useState<AdminUser | null>(null)

  const rolesByKey = indexRoles(roles)
  const tab = search.tab ?? 'users'
  const detailsUser = users.find((user) => user.id === detailsUserId) ?? null
  const userActions: UserActions = {
    onViewDetails: (user) => setDetailsUserId(user.id),
    onImpersonate: (user) => {
      setDetailsUserId(null)
      setImpersonateTarget(user)
    },
    onEdit: setEditTarget,
    onDelete: setDeleteTarget,
    getImpersonationBlock: (user) => getImpersonationBlock(user, rolesByKey, currentUserId),
    getEditBlock: (user) => getEditBlock(user, rolesByKey, currentUserId),
    getDeleteBlock: (user) => getDeleteBlock(user, rolesByKey, currentUserId),
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Access control"
        description="See who can sign in, where they are signed in, and view the app as any staff member."
      />

      <Tabs
        value={tab}
        onValueChange={(value) => {
          if (isTab(value)) onSearchChange({ tab: value === 'users' ? undefined : value })
        }}
        className="gap-4"
      >
        <TabsList className="w-full sm:w-fit">
          <TabsTrigger value="users" className="px-3">
            <Users aria-hidden />
            Users
          </TabsTrigger>
          <TabsTrigger value="sessions" className="px-3">
            <MonitorSmartphone aria-hidden />
            Sessions
          </TabsTrigger>
          <TabsTrigger value="roles" className="px-3">
            <KeyRound aria-hidden />
            Roles & permissions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <UserActionsContext value={userActions}>
            <UsersTab users={users} roles={roles} />
          </UserActionsContext>
        </TabsContent>
        <TabsContent value="sessions">
          <SessionsTab
            filters={{
              page: search.page ?? 1,
              pageSize: search.pageSize ?? SESSIONS_PAGE_SIZE,
              role: search.role,
              type: search.type ?? 'all',
            }}
            roles={roles}
            onFiltersChange={onSearchChange}
          />
        </TabsContent>
        <TabsContent value="roles">
          <h2 className="font-heading text-base font-medium">Roles & permissions</h2>
        </TabsContent>
      </Tabs>

      <UserDetailsSheet
        user={detailsUser}
        roles={rolesByKey}
        currentUserId={currentUserId}
        actions={userActions}
        onClose={() => setDetailsUserId(null)}
      />
      <EditUserDialog
        user={editTarget}
        roles={rolesByKey}
        currentUserId={currentUserId}
        onClose={() => setEditTarget(null)}
      />
      <DeleteUserDialog
        user={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDeleted={(user) => {
          if (user.id === detailsUserId) setDetailsUserId(null)
        }}
      />
      <ImpersonateDialog user={impersonateTarget} onClose={() => setImpersonateTarget(null)} />
    </div>
  )
}
