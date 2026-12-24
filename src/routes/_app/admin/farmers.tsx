import { createFileRoute } from '@tanstack/react-router'
import { FarmersPage } from '@/features/farmers/components/farmers-page'
import { DEFAULT_FARMER_TAB, farmersSearchSchema } from '@/features/farmers/schemas'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'
import { useRememberPageSearch } from '@/stores/view-state-store'

export const Route = createFileRoute('/_app/admin/farmers')({
  validateSearch: farmersSearchSchema,
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  staticData: { title: 'Farmers' },
  component: FarmersRoute,
})

function FarmersRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  useRememberPageSearch(Route.to, search)

  return (
    <FarmersPage
      tab={search.tab}
      onTabChange={(next) =>
        void navigate({
          search: { tab: next === DEFAULT_FARMER_TAB ? undefined : next },
          replace: true,
        })
      }
    />
  )
}
