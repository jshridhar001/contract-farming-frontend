import { createFileRoute } from '@tanstack/react-router'
import { RougingsPage } from '@/features/rouging/components/rougings-page'
import { rougingSearchSchema } from '@/features/rouging/search'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'
import { useRememberPageSearch } from '@/stores/view-state-store'

export const Route = createFileRoute('/_app/admin/rouging')({
  validateSearch: rougingSearchSchema,
  staticData: { title: 'Rouging' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  component: RougingRoute,
})

function RougingRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  useRememberPageSearch(Route.to, search)

  return (
    <RougingsPage
      search={search}
      onSearchChange={(patch) =>
        void navigate({ search: (current) => ({ ...current, ...patch }), replace: true })
      }
    />
  )
}
