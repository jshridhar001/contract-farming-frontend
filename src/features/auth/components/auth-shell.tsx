import type { ReactNode } from 'react'
import { ClipboardCheck, Sprout, Truck } from 'lucide-react'
import { BrandLogo } from '@/components/shared/brand-logo'

const VALUE_POINTS = [
  {
    icon: Sprout,
    title: 'Contracts to harvest',
    description: 'Track every farmer, contract and field across the season.',
  },
  {
    icon: Truck,
    title: 'Seed supply in one place',
    description: 'Requisitions, cold storage, nikasi and dispatch, end to end.',
  },
  {
    icon: ClipboardCheck,
    title: 'Field work that adds up',
    description: 'Visits, field operations, grading and settlements, all recorded.',
  },
] as const

const CURRENT_YEAR = new Date().getFullYear()

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <aside className="hidden flex-col justify-between gap-12 bg-primary p-10 text-primary-foreground lg:flex">
        <BrandLogo inverted subtitle="Contract Farming" />
        <div className="flex max-w-md flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h2 className="font-heading text-3xl font-semibold tracking-tight">
              Potato seed contract farming
            </h2>
            <p className="text-primary-foreground/80">
              One workspace for head office, field officers and accounts to run the seed
              programme season by season.
            </p>
          </div>
          <ul className="flex flex-col gap-5">
            {VALUE_POINTS.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-foreground/10">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="flex flex-col gap-1">
                  <span className="font-medium">{title}</span>
                  <span className="text-sm text-primary-foreground/80">{description}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-primary-foreground/70">
          © {CURRENT_YEAR} Bhatti Agritech. All rights reserved.
        </p>
      </aside>
      <main className="flex flex-col items-center justify-center gap-8 p-6 md:p-10">
        <BrandLogo subtitle="Contract Farming" className="lg:hidden" />
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  )
}
