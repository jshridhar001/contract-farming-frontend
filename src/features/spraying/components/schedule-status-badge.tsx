import { Badge } from '@/components/ui/badge'
import { SCHEDULE_STATUS_LABELS } from '../lib/schedule'
import type { ScheduleStatus } from '../api/types'

const VARIANT: Record<ScheduleStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  DONE: 'secondary',
  DUE_TODAY: 'destructive',
  OVERDUE: 'destructive',
  UPCOMING: 'outline',
  IF_CONTROLLED: 'outline',
}

export function ScheduleStatusBadge({ status }: { status: ScheduleStatus }) {
  return <Badge variant={VARIANT[status]}>{SCHEDULE_STATUS_LABELS[status]}</Badge>
}
