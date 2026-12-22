import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { VenetianMask } from 'lucide-react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { ROLE_LABELS } from '@/config/roles'
import { impersonateUserMutationOptions } from '@/features/auth/api/auth.mutations'
import type { AdminUser } from '../api/types'

type ImpersonateDialogProps = {
  user: AdminUser | null
  onClose: () => void
}

export function ImpersonateDialog({ user, onClose }: ImpersonateDialogProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const impersonate = useMutation(impersonateUserMutationOptions(queryClient))

  const handleConfirm = async () => {
    if (!user) return
    const session = await impersonate.mutateAsync(user.id).catch(() => null)
    if (!session) return
    toast.success(`You are now viewing the app as ${session.name}`)
    await router.invalidate()
    await router.navigate({ to: '/dashboard' })
  }

  return (
    <AlertDialog
      open={user !== null}
      onOpenChange={(open) => {
        if (!open && !impersonate.isPending) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <VenetianMask />
          </AlertDialogMedia>
          <AlertDialogTitle>Impersonate {user?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            You will see the app exactly as {user?.name}
            {user?.role ? ` (${ROLE_LABELS[user.role]})` : ''} does, for up to 1 hour. Admin
            actions are disabled while impersonating, and the session is recorded in the activity
            log.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={impersonate.isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={impersonate.isPending} onClick={handleConfirm}>
            {impersonate.isPending ? 'Starting…' : 'Start impersonating'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
