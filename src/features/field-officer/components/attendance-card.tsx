import { useState } from 'react'
import { LogIn, LogOut, MapPin } from 'lucide-react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' })
const todayFormat = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

/** UI only: check-in will call the attendance API (with geolocation) once it exists. */
export function AttendanceCard() {
  const [todayLabel] = useState(() => todayFormat.format(new Date()))
  const [checkedInAt, setCheckedInAt] = useState<Date | null>(null)
  const [checkedOutAt, setCheckedOutAt] = useState<Date | null>(null)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Today's attendance</CardTitle>
        <CardDescription>{todayLabel}</CardDescription>
        <CardAction>
          <StatusBadge status={checkedInAt ? 'PRESENT' : 'NOT_CHECKED_IN'} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex flex-col gap-1">
            <dt className="text-muted-foreground">Check in</dt>
            <dd className="font-secondary font-medium tabular-nums">
              {checkedInAt ? timeFormat.format(checkedInAt) : '—'}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted-foreground">Check out</dt>
            <dd className="font-secondary font-medium tabular-nums">
              {checkedOutAt ? timeFormat.format(checkedOutAt) : '—'}
            </dd>
          </div>
        </dl>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5" aria-hidden />
          Your location is recorded when you check in and out.
        </p>
        {!checkedInAt ? (
          <Button size="lg" className="w-full" onClick={() => setCheckedInAt(new Date())}>
            <LogIn aria-hidden />
            Check in
          </Button>
        ) : (
          <Button
            size="lg"
            variant="outline"
            className="w-full"
            disabled={checkedOutAt !== null}
            onClick={() => setCheckedOutAt(new Date())}
          >
            <LogOut aria-hidden />
            {checkedOutAt ? 'Checked out' : 'Check out'}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
