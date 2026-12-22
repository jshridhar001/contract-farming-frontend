import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CircleAlert } from 'lucide-react'
import { useAppForm } from '@/components/form/form-hook'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FieldGroup } from '@/components/ui/field'
import { ROLE_LABELS } from '@/config/roles'
import { updateUserMutationOptions } from '../api/access-control.mutations'
import type { AdminUser, UpdateUserInput } from '../api/types'
import { getRoleOptions, isEditableRole, type RolesByKey } from '../lib/users'
import { editUserSchema, type EditUserValues } from '../schemas'

type EditUserDialogProps = {
  user: AdminUser | null
  roles: RolesByKey
  currentUserId: string
  onClose: () => void
}

export function EditUserDialog({ user, roles, currentUserId, onClose }: EditUserDialogProps) {
  return (
    <Dialog
      open={user !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="sm:max-w-md">
        {user && (
          <EditUserForm
            key={user.id}
            user={user}
            roles={roles}
            currentUserId={currentUserId}
            onDone={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function getChanges(user: AdminUser, values: EditUserValues): UpdateUserInput {
  const changes: UpdateUserInput = {}
  const name = values.name.trim()
  const email = values.email.trim().toLowerCase()
  if (name !== user.name) changes.name = name
  if (email !== user.email) changes.email = email
  if (values.emailVerified !== user.emailVerified) changes.emailVerified = values.emailVerified
  if (values.role !== user.role && isEditableRole(values.role)) changes.role = values.role
  return changes
}

type EditUserFormProps = {
  user: AdminUser
  roles: RolesByKey
  currentUserId: string
  onDone: () => void
}

function EditUserForm({ user, roles, currentUserId, onDone }: EditUserFormProps) {
  const queryClient = useQueryClient()
  const update = useMutation(updateUserMutationOptions(queryClient))
  const roleOptions = getRoleOptions(user, roles, currentUserId)
  const isSelf = user.id === currentUserId

  const form = useAppForm({
    defaultValues: {
      name: user.name,
      email: user.email,
      role: user.role ?? '',
      emailVerified: user.emailVerified,
    } satisfies EditUserValues,
    validators: { onSubmit: editUserSchema },
    onSubmit: async ({ value }) => {
      const changes = getChanges(user, value)
      if (Object.keys(changes).length === 0) {
        onDone()
        return
      }
      const updated = await update.mutateAsync({ userId: user.id, changes }).catch(() => null)
      if (updated) onDone()
    },
  })

  const currentRoleLabel = user.role ? ROLE_LABELS[user.role] : 'No role'
  const lockedRoleReason = isSelf
    ? 'You cannot change your own role.'
    : 'Your role cannot move this account to a different role.'

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <DialogHeader>
        <DialogTitle>Edit user</DialogTitle>
        <DialogDescription>Update {user.name}'s account details and role.</DialogDescription>
      </DialogHeader>

      <FieldGroup>
        {update.isError && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Could not save changes</AlertTitle>
            <AlertDescription>{update.error.message}</AlertDescription>
          </Alert>
        )}
        <form.AppField name="name">
          {(field) => <field.TextField label="Full name" autoComplete="off" />}
        </form.AppField>
        <form.AppField name="email">
          {(field) => <field.TextField label="Email" type="email" autoComplete="off" />}
        </form.AppField>
        <form.AppField name="role">
          {(field) =>
            roleOptions ? (
              <field.SelectField
                label="Role"
                options={roleOptions}
                description="Changes what this person can see and do after their next sign-in."
              />
            ) : (
              <field.SelectField
                label="Role"
                options={[{ value: user.role ?? '', label: currentRoleLabel }]}
                description={lockedRoleReason}
                disabled
              />
            )
          }
        </form.AppField>
        <form.AppField name="emailVerified">
          {(field) => (
            <field.SwitchField
              label="Email verified"
              description="Unverified accounts cannot sign in."
            />
          )}
        </form.AppField>
      </FieldGroup>

      <DialogFooter>
        <DialogClose render={<Button variant="outline" type="button" />}>Cancel</DialogClose>
        <form.AppForm>
          <form.SubmitButton pendingLabel="Saving…">Save changes</form.SubmitButton>
        </form.AppForm>
      </DialogFooter>
    </form>
  )
}
