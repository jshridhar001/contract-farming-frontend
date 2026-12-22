import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type FormSectionProps = {
  icon: LucideIcon
  title: string
  description: string
  children: ReactNode
}

/** One titled card of related fields in the farmer form. */
export function FormSection({ icon: Icon, title, description, children }: FormSectionProps) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <div className="flex items-center gap-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden />
        </div>
        <div className="flex min-w-0 flex-col">
          <h3 className="text-sm font-medium">{title}</h3>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </section>
  )
}
