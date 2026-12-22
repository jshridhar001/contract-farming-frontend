import { Sprout } from 'lucide-react'
import { cn } from '@/lib/utils'

type BrandMarkProps = {
  inverted?: boolean
  className?: string
}

export function BrandMark({ inverted = false, className }: BrandMarkProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-lg',
        inverted ? 'bg-primary-foreground text-primary' : 'bg-primary text-primary-foreground',
        className,
      )}
    >
      <Sprout className="size-5" />
    </span>
  )
}

type BrandLogoProps = BrandMarkProps & {
  subtitle?: string
}

export function BrandLogo({ inverted = false, subtitle, className }: BrandLogoProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <BrandMark inverted={inverted} />
      <div className="flex flex-col leading-tight">
        <span className="font-heading text-base font-semibold tracking-tight">
          Bhatti Agritech
        </span>
        {subtitle && (
          <span
            className={cn(
              'text-xs',
              inverted ? 'text-primary-foreground/80' : 'text-muted-foreground',
            )}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  )
}
