import { createFileRoute } from '@tanstack/react-router'
import { DispatchPage } from '@/features/dispatch/components/dispatch-page'
import { dispatchSearchSchema } from '@/features/dispatch/schemas'
import { useRememberPageSearch } from '@/stores/view-state-store'

export const Route = createFileRoute('/_app/admin/dispatch/')({
  validateSearch: dispatchSearchSchema,
  component: DispatchRoute,
})

function DispatchRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  useRememberPageSearch(Route.to, search)

  return (
    <DispatchPage
      search={search}
      onSearchChange={(patch) =>
        void navigate({ search: (current) => ({ ...current, ...patch }), replace: true })
      }
    />
  )
}
