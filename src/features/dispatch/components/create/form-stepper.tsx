import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export type DispatchStep = 1 | 2

const STEPS: ReadonlyArray<{ step: DispatchStep; title: string; description: string }> = [
  { step: 1, title: 'Select requisitions', description: 'Choose what goes on the truck' },
  { step: 2, title: 'Fill details', description: 'Truck, destination and weights' },
]

type FormStepperProps = {
  current: DispatchStep
  /** Called with an earlier step; later ones are reached with the form's own buttons. */
  onBackTo: (step: DispatchStep) => void
}

export function FormStepper({ current, onBackTo }: FormStepperProps) {
  return (
    <nav aria-label="Dispatch form progress">
      <ol className="flex items-center gap-3">
        {STEPS.map(({ step, title, description }) => {
          const isDone = step < current
          return (
            <li key={step} className="flex items-center gap-3 last:flex-none sm:flex-1">
              <button
                type="button"
                disabled={!isDone}
                aria-current={step === current ? 'step' : undefined}
                onClick={() => onBackTo(step)}
                className="flex items-center gap-2.5 rounded-lg text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-full font-secondary text-sm font-medium',
                    step <= current
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground',
                  )}
                >
                  {isDone ? <Check className="size-4" aria-label="Done" /> : step}
                </span>
                <span className="flex flex-col">
                  <span
                    className={cn(
                      'text-sm font-medium',
                      step > current && 'text-muted-foreground',
                    )}
                  >
                    {title}
                  </span>
                  <span className="hidden text-xs text-muted-foreground sm:block">
                    {description}
                  </span>
                </span>
              </button>
              {step < STEPS.length && (
                <span
                  className={cn('hidden h-px flex-1 bg-border sm:block', isDone && 'bg-primary')}
                  aria-hidden
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
