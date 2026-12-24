import { createFileRoute } from '@tanstack/react-router'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'
import { SeedSupplySummaryPage } from '@/features/seed-supply-summary/components/summary-page'
import { seedSupplySummarySearchSchema } from '@/features/seed-supply-summary/schemas'
import { useRememberPageSearch } from '@/stores/view-state-store'

export const Route = createFileRoute('/_app/admin/seed-supply-summary')({
  validateSearch: seedSupplySummarySearchSchema,
  staticData: { title: 'Seed supply summary' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  component: SeedSupplySummaryRoute,
})

function SeedSupplySummaryRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  useRememberPageSearch(Route.to, search)

  return (
    <SeedSupplySummaryPage
      search={search}
      onSearchChange={(patch) =>
        void navigate({ search: (current) => ({ ...current, ...patch }), replace: true })
      }
    />
  )
}
