import { createFileRoute } from '@tanstack/react-router'
import { ActivityLogPage } from '@/features/activity-log/components/activity-log-page'

export const Route = createFileRoute('/_app/admin/activity-log')({
  staticData: { title: 'Activity log' },
  component: ActivityLogPage,
})
