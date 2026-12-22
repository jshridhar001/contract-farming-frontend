import { createFileRoute } from '@tanstack/react-router'
import { fieldOfficerDashboardQueryOptions } from '@/features/field-officer/api/dashboard.queries'
import { FieldOfficerDashboard } from '@/features/field-officer/components/field-officer-dashboard'
import { useSessionStore } from '@/stores/session-store'

export const Route = createFileRoute('/_app/field-officer/dashboard')({
  staticData: { title: 'Dashboard' },
  loader: ({ context }) =>
    context.queryClient.query({
      ...fieldOfficerDashboardQueryOptions(useSessionStore.getState().selectedSeason),
      staleTime: 'static',
    }),
  component: FieldOfficerDashboard,
})
