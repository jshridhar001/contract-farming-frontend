import { createFileRoute } from '@tanstack/react-router'
import { StockTransfersPage } from '@/features/stock-transfers/components/transfers-page'
import { stockTransferSearchSchema } from '@/features/stock-transfers/schemas'
import { useRememberPageSearch } from '@/stores/view-state-store'

export const Route = createFileRoute('/_app/admin/stock-transfers/')({
  validateSearch: stockTransferSearchSchema,
  component: StockTransfersRoute,
})

function StockTransfersRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  useRememberPageSearch(Route.to, search)

  return (
    <StockTransfersPage
      search={search}
      onSearchChange={(patch) =>
        void navigate({ search: (current) => ({ ...current, ...patch }), replace: true })
      }
    />
  )
}
