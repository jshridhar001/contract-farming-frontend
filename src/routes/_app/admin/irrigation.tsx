import { createFileRoute } from '@tanstack/react-router'
import { IrrigationsPage } from '@/features/irrigation/components/irrigations-page'
import { irrigationSearchSchema } from '@/features/irrigation/search'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'
import { useRememberPageSearch } from '@/stores/view-state-store'

export const Route = createFileRoute('/_app/admin/irrigation')({
  validateSearch: irrigationSearchSchema,
  staticData: { title: 'Irrigation' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  component: IrrigationRoute,
})

function IrrigationRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  useRememberPageSearch(Route.to, search)

  return (
    <IrrigationsPage
      search={search}
      onSearchChange={(patch) =>
        void navigate({ search: (current) => ({ ...current, ...patch }), replace: true })
      }
    />
  )
}
