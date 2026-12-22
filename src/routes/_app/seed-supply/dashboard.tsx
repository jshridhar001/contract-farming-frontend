import { createFileRoute } from '@tanstack/react-router'
import { seedSupplyDashboardQueryOptions } from '@/features/seed-supply/api/dashboard.queries'
import { SeedSupplyDashboard } from '@/features/seed-supply/components/seed-supply-dashboard'
import { useSessionStore } from '@/stores/session-store'

export const Route = createFileRoute('/_app/seed-supply/dashboard')({
  staticData: { title: 'Dashboard' },
  loader: ({ context }) =>
    context.queryClient.query({
      ...seedSupplyDashboardQueryOptions(useSessionStore.getState().selectedSeason),
      staleTime: 'static',
    }),
  component: SeedSupplyDashboard,
})
