import { Check, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'

type CapabilityMarkProps = {
  allowed: boolean
  /** Read by screen readers, e.g. "Programme manager: Add staff". */
  label: string
  className?: string
}

export function CapabilityMark({ allowed, label, className }: CapabilityMarkProps) {
  return (
    <span
      className={cn(
        'inline-flex size-6 items-center justify-center rounded-full',
        allowed ? 'bg-success/10 text-success dark:bg-success/20' : 'text-muted-foreground/50',
        className,
      )}
    >
      {allowed ? (
        <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
      ) : (
        <Minus className="size-3.5" aria-hidden />
      )}
      <span className="sr-only">
        {label}: {allowed ? 'allowed' : 'not allowed'}
      </span>
    </span>
  )
}
