import { createFileRoute } from '@tanstack/react-router'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'
import { SeedContractsPage } from '@/features/seed-contracts/components/seed-contracts-page'
import { seedContractsSearchSchema } from '@/features/seed-contracts/schemas'
import { useRememberPageSearch } from '@/stores/view-state-store'

export const Route = createFileRoute('/_app/admin/seed-contracts')({
  validateSearch: seedContractsSearchSchema,
  staticData: { title: 'Seed contracts' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  component: SeedContractsRoute,
})

function SeedContractsRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  useRememberPageSearch(Route.to, search)

  return (
    <SeedContractsPage
      search={search}
      onSearchChange={(patch) =>
        void navigate({ search: (current) => ({ ...current, ...patch }), replace: true })
      }
    />
  )
}
