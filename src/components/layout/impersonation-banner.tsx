import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { VenetianMask } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ROLE_LABELS } from '@/config/roles'
import { stopImpersonatingMutationOptions } from '@/features/auth/api/auth.mutations'
import type { SessionUser } from '@/features/auth/types'

export function ImpersonationBanner({ user }: { user: SessionUser }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const stop = useMutation(stopImpersonatingMutationOptions(queryClient))

  const handleStop = async () => {
    const admin = await stop.mutateAsync().catch(() => null)
    if (!admin) return
    await router.invalidate()
    await router.navigate({ to: '/admin/access-control' })
  }

  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b bg-info/10 px-4 py-2 text-sm dark:bg-info/20"
    >
      <VenetianMask className="size-4 shrink-0 text-info" aria-hidden />
      <p className="min-w-0 flex-1">
        Viewing as <span className="font-medium">{user.name}</span>
        <span className="text-muted-foreground"> · {ROLE_LABELS[user.role]}</span>
      </p>
      <Button size="sm" variant="outline" onClick={handleStop} disabled={stop.isPending}>
        {stop.isPending ? 'Returning…' : 'Stop impersonating'}
      </Button>
    </div>
  )
}
