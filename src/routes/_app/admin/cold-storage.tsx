import { createFileRoute } from '@tanstack/react-router'
import { ColdStoragePage } from '@/features/cold-storage/components/cold-storage-page'
import { coldStorageSearchSchema } from '@/features/cold-storage/schemas'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'
import { useRememberPageSearch } from '@/stores/view-state-store'

export const Route = createFileRoute('/_app/admin/cold-storage')({
  validateSearch: coldStorageSearchSchema,
  staticData: { title: 'Cold storage' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  component: ColdStorageRoute,
})

function ColdStorageRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  useRememberPageSearch(Route.to, search)

  return (
    <ColdStoragePage
      search={search}
      onSearchChange={(patch) =>
        void navigate({ search: (current) => ({ ...current, ...patch }), replace: true })
      }
    />
  )
}
