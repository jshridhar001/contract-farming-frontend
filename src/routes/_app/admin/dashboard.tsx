import { createFileRoute } from '@tanstack/react-router'
import { adminDashboardQueryOptions } from '@/features/admin/api/dashboard.queries'
import { AdminDashboard } from '@/features/admin/components/admin-dashboard'
import { useSessionStore } from '@/stores/session-store'

export const Route = createFileRoute('/_app/admin/dashboard')({
  staticData: { title: 'Dashboard' },
  loader: ({ context }) =>
    context.queryClient.query({
      ...adminDashboardQueryOptions(useSessionStore.getState().selectedSeason),
      staleTime: 'static',
    }),
  component: AdminDashboard,
})
