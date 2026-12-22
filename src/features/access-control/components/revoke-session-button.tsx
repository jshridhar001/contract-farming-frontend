import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { LogOut } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { revokeSessionMutationOptions } from '../api/access-control.mutations'
import type { AdminSession } from '../api/types'
import { describeUserAgent } from '../lib/user-agent'

export function RevokeSessionButton({ session }: { session: AdminSession }) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const revoke = useMutation(revokeSessionMutationOptions(queryClient))

  const handleRevoke = async () => {
    const revoked = await revoke.mutateAsync(session.id).catch(() => null)
    if (revoked) setOpen(false)
  }

  return (
    <>
      <Button variant="ghost" size="sm" className="font-sans" onClick={() => setOpen(true)}>
        <LogOut data-icon="inline-start" aria-hidden />
        Sign out
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out this session?</AlertDialogTitle>
            <AlertDialogDescription>
              {session.user.name} will be signed out on {describeUserAgent(session.userAgent)}
              {session.ipAddress ? ` (${session.ipAddress})` : ''} and will need to sign in again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={revoke.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={revoke.isPending}
              onClick={handleRevoke}
            >
              {revoke.isPending ? 'Signing out…' : 'Sign out session'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
