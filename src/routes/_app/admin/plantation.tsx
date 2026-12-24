import { createFileRoute } from '@tanstack/react-router'
import { PlantationsPage } from '@/features/plantations/components/plantations-page'
import { plantationSearchSchema } from '@/features/plantations/search'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'
import { useRememberPageSearch } from '@/stores/view-state-store'

export const Route = createFileRoute('/_app/admin/plantation')({
  validateSearch: plantationSearchSchema,
  staticData: { title: 'Plantation' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  component: PlantationRoute,
})

function PlantationRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  useRememberPageSearch(Route.to, search)

  return (
    <PlantationsPage
      search={search}
      onSearchChange={(patch) =>
        void navigate({ search: (current) => ({ ...current, ...patch }), replace: true })
      }
    />
  )
}
