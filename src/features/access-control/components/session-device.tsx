import { Monitor, Smartphone } from 'lucide-react'
import { describeUserAgent, isMobileUserAgent } from '../lib/user-agent'

type SessionDeviceProps = {
  userAgent: string | null
  ipAddress: string | null
}

export function SessionDevice({ userAgent, ipAddress }: SessionDeviceProps) {
  const Icon = isMobileUserAgent(userAgent) ? Smartphone : Monitor
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-sans font-medium">{describeUserAgent(userAgent)}</span>
        <span className="truncate font-secondary text-xs text-muted-foreground tabular-nums">
          {ipAddress ?? 'Unknown IP'}
        </span>
      </div>
    </div>
  )
}
