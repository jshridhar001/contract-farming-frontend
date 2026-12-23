import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type SegmentedControlProps<TValue extends string> = {
  label: string
  options: ReadonlyArray<{ value: TValue; label: ReactNode }>
  value: TValue
  onChange: (value: TValue) => void
}

/** A compact one-of-many switch, lighter than the page's main tabs. */
export function SegmentedControl<TValue extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<TValue>) {
  return (
    <div role="group" aria-label={label} className="inline-flex w-fit rounded-lg border p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'inline-flex h-7 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
            option.value === value && 'bg-primary/10 text-primary hover:text-primary dark:bg-muted dark:text-foreground',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
