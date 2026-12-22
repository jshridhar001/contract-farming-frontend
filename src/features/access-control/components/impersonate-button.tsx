import { VenetianMask } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

type ImpersonateButtonProps = {
  /** Reason impersonation is not allowed; the button is disabled and explains it on hover. */
  blockedReason: string | null
  onClick: () => void
  size?: 'sm' | 'default'
  className?: string
}

export function ImpersonateButton({
  blockedReason,
  onClick,
  size = 'sm',
  className,
}: ImpersonateButtonProps) {
  const button = (
    <Button
      variant="outline"
      size={size}
      className={className}
      disabled={blockedReason !== null}
      onClick={onClick}
    >
      <VenetianMask data-icon="inline-start" aria-hidden />
      Impersonate
    </Button>
  )

  if (!blockedReason) return button

  return (
    <Tooltip>
      <TooltipTrigger render={<span className={cn('inline-flex', className)} tabIndex={0} />}>
        {button}
      </TooltipTrigger>
      <TooltipContent>{blockedReason}</TooltipContent>
    </Tooltip>
  )
}
