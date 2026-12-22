import { useQuery } from '@tanstack/react-query'
import { CircleAlert, MonitorOff } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDateTime } from '@/lib/format'
import { userSessionsQueryOptions } from '../api/access-control.queries'
import { RevokeSessionButton } from './revoke-session-button'
import { SessionBadges } from './session-badges'
import { SessionDevice } from './session-device'

export function UserSessionsList({ userId }: { userId: string }) {
  const { data, isPending, isError, error } = useQuery(userSessionsQueryOptions(userId))

  if (isPending) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </div>
    )
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <CircleAlert />
        <AlertTitle>Could not load sessions</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  if (data.items.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
        <MonitorOff className="size-4 shrink-0" aria-hidden />
        Not signed in on any device.
      </div>
    )
  }

  return (
    <ul className="flex flex-col divide-y rounded-lg border">
      {data.items.map((session) => (
        <li key={session.id} className="flex flex-col gap-2 p-3">
          <div className="flex items-start justify-between gap-2">
            <SessionDevice userAgent={session.userAgent} ipAddress={session.ipAddress} />
            {session.canRevoke && <RevokeSessionButton session={session} />}
          </div>
          <SessionBadges session={session} />
          <p className="font-secondary text-xs text-muted-foreground tabular-nums">
            Signed in {formatDateTime(session.createdAt)} · Expires {formatDateTime(session.expiresAt)}
          </p>
        </li>
      ))}
    </ul>
  )
}
