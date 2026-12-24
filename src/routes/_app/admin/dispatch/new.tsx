import { createFileRoute } from '@tanstack/react-router'
import { NewDispatchPage } from '@/features/dispatch/components/create/new-dispatch-page'

export const Route = createFileRoute('/_app/admin/dispatch/new')({
  staticData: { title: 'New dispatch' },
  component: NewDispatchPage,
})
