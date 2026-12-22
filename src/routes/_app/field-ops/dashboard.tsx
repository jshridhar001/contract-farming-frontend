import { createFileRoute } from '@tanstack/react-router'
import { fieldOpsDashboardQueryOptions } from '@/features/field-ops/api/dashboard.queries'
import { FieldOpsDashboard } from '@/features/field-ops/components/field-ops-dashboard'
import { useSessionStore } from '@/stores/session-store'

export const Route = createFileRoute('/_app/field-ops/dashboard')({
  staticData: { title: 'Dashboard' },
  loader: ({ context }) =>
    context.queryClient.query({
      ...fieldOpsDashboardQueryOptions(useSessionStore.getState().selectedSeason),
      staleTime: 'static',
    }),
  component: FieldOpsDashboard,
})
