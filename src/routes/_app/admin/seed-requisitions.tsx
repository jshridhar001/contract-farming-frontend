import { createFileRoute } from '@tanstack/react-router'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'
import { SeedRequisitionsPage } from '@/features/seed-requisitions/components/seed-requisitions-page'
import { seedRequisitionsSearchSchema } from '@/features/seed-requisitions/schemas'
import { useRememberPageSearch } from '@/stores/view-state-store'

export const Route = createFileRoute('/_app/admin/seed-requisitions')({
  validateSearch: seedRequisitionsSearchSchema,
  staticData: { title: 'Seed requisitions' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  component: SeedRequisitionsRoute,
})

function SeedRequisitionsRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  useRememberPageSearch(Route.to, search)

  return (
    <SeedRequisitionsPage
      search={search}
      onSearchChange={(patch) =>
        void navigate({ search: (current) => ({ ...current, ...patch }), replace: true })
      }
    />
  )
}
