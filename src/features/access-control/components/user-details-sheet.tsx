import type { ReactNode } from 'react'
import { Lock, Pencil, Trash2 } from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { ROLE_LABELS } from '@/config/roles'
import { formatDate } from '@/lib/format'
import type { AdminUser } from '../api/types'
import { canViewSessions, getUserStatus, type RolesByKey } from '../lib/users'
import { ImpersonateButton } from './impersonate-button'
import { PermissionList } from './permission-list'
import type { UserActions } from './user-actions-context'
import { UserIdentity } from './user-identity'
import { UserSessionsList } from './user-sessions-list'

type UserDetailsSheetProps = {
  user: AdminUser | null
  roles: RolesByKey
  currentUserId: string
  actions: UserActions
  onClose: () => void
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-heading text-sm font-medium">{title}</h3>
      {children}
    </section>
  )
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  )
}

export function UserDetailsSheet({
  user,
  roles,
  currentUserId,
  actions,
  onClose,
}: UserDetailsSheetProps) {
  return (
    <Sheet
      open={user !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent className="w-full gap-0 sm:max-w-md">
        {user && (
          <UserDetails
            user={user}
            roles={roles}
            currentUserId={currentUserId}
            actions={actions}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}

function UserDetails({
  user,
  roles,
  currentUserId,
  actions,
}: Omit<UserDetailsSheetProps, 'user' | 'onClose'> & { user: AdminUser }) {
  const editBlock = actions.getEditBlock(user)
  const deleteBlock = actions.getDeleteBlock(user)
  const role = user.role ? roles.get(user.role) : undefined
  const status = getUserStatus(user)

  return (
    <>
      <SheetHeader className="gap-3 border-b pr-12">
        <SheetTitle className="sr-only">{user.name}</SheetTitle>
        <SheetDescription className="sr-only">
          Account, permissions and active sessions for {user.name}.
        </SheetDescription>
        <UserIdentity name={user.name} email={user.email} image={user.image} size="lg" />
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={status} />
          {role?.isAdmin && <Badge variant="outline">Head office</Badge>}
        </div>
      </SheetHeader>

      <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4">
        <Section title="Account">
          <dl className="flex flex-col gap-2 text-sm">
            <DetailRow label="Role">{user.role ? ROLE_LABELS[user.role] : 'No role'}</DetailRow>
            <DetailRow label="Email verified">{user.emailVerified ? 'Yes' : 'No'}</DetailRow>
            <DetailRow label="Joined">
              <span className="font-secondary tabular-nums">{formatDate(user.createdAt)}</span>
            </DetailRow>
            {user.banned && (
              <>
                <DetailRow label="Suspended until">
                  <span className="font-secondary tabular-nums">
                    {user.banExpires ? formatDate(user.banExpires) : 'Indefinitely'}
                  </span>
                </DetailRow>
                {user.banReason && <DetailRow label="Reason">{user.banReason}</DetailRow>}
              </>
            )}
          </dl>
        </Section>

        <Separator />

        <Section title="Permissions">
          {role ? (
            <>
              <p className="text-sm text-muted-foreground">{role.description}</p>
              <PermissionList permissions={role.permissions} />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">This account has no role assigned.</p>
          )}
        </Section>

        <Separator />

        <Section title="Active sessions">
          {canViewSessions(user, roles, currentUserId) ? (
            <UserSessionsList userId={user.id} />
          ) : (
            <div className="flex items-center gap-3 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              <Lock className="size-4 shrink-0" aria-hidden />
              Your role cannot view this account's sessions.
            </div>
          )}
        </Section>
      </div>

      <SheetFooter className="border-t">
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            disabled={editBlock !== null}
            title={editBlock ?? undefined}
            onClick={() => actions.onEdit(user)}
          >
            <Pencil data-icon="inline-start" aria-hidden />
            Edit
          </Button>
          <Button
            variant="destructive"
            disabled={deleteBlock !== null}
            title={deleteBlock ?? undefined}
            onClick={() => actions.onDelete(user)}
          >
            <Trash2 data-icon="inline-start" aria-hidden />
            Delete
          </Button>
        </div>
        <ImpersonateButton
          size="default"
          className="w-full"
          blockedReason={actions.getImpersonationBlock(user)}
          onClick={() => actions.onImpersonate(user)}
        />
      </SheetFooter>
    </>
  )
}
