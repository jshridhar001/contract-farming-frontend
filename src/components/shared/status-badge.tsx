import { cva } from 'class-variance-authority'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const statusBadgeVariants = cva('', {
  variants: {
    tone: {
      success: 'bg-success/10 text-success dark:bg-success/20',
      warning: 'bg-warning/10 text-warning dark:bg-warning/20',
      info: 'bg-info/10 text-info dark:bg-info/20',
      destructive: 'bg-destructive/10 text-destructive dark:bg-destructive/20',
      neutral: 'bg-muted text-muted-foreground',
    },
  },
})

type Tone = 'success' | 'warning' | 'info' | 'destructive' | 'neutral'

const STATUS_TONE = {
  ACTIVE: 'success',
  CURRENT: 'success',
  APPROVED: 'success',
  DELIVERED: 'success',
  RECEIVED: 'success',
  DONE: 'success',
  GRADED: 'success',
  FULLY_ALLOCATED: 'success',
  PRESENT: 'success',
  SELECTED: 'success',
  PENDING: 'warning',
  NOT_GRADED: 'warning',
  UNVERIFIED: 'warning',
  IN_PROGRESS: 'info',
  IMPERSONATED: 'info',
  IN_TRANSIT: 'info',
  PARTIALLY_ALLOCATED: 'info',
  ON_LEAVE: 'info',
  REJECTED: 'destructive',
  OVERDUE: 'destructive',
  ABSENT: 'destructive',
  BLACKLISTED: 'destructive',
  SUSPENDED: 'destructive',
  CANCELLED: 'neutral',
  NULL: 'neutral',
  UNALLOCATED: 'neutral',
  WITHDRAWN: 'neutral',
  INACTIVE: 'neutral',
  NOT_CHECKED_IN: 'neutral',
} as const satisfies Record<string, Tone>

export type Status = keyof typeof STATUS_TONE

function formatStatus(status: Status) {
  const text = status.toLowerCase().replaceAll('_', ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

type StatusBadgeProps = {
  status: Status
  label?: string
  className?: string
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  return (
    <Badge className={cn(statusBadgeVariants({ tone: STATUS_TONE[status] }), className)}>
      {label ?? formatStatus(status)}
    </Badge>
  )
}
