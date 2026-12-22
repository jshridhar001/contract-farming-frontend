import { createFileRoute } from '@tanstack/react-router'
import { settlementsDashboardQueryOptions } from '@/features/settlements/api/dashboard.queries'
import { SettlementsDashboard } from '@/features/settlements/components/settlements-dashboard'
import { useSessionStore } from '@/stores/session-store'

export const Route = createFileRoute('/_app/settlements/dashboard')({
  staticData: { title: 'Dashboard' },
  loader: ({ context }) =>
    context.queryClient.query({
      ...settlementsDashboardQueryOptions(useSessionStore.getState().selectedSeason),
      staleTime: 'static',
    }),
  component: SettlementsDashboard,
})
