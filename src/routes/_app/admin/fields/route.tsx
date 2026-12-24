import { createFileRoute, Outlet } from '@tanstack/react-router'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'

export const Route = createFileRoute('/_app/admin/fields')({
  staticData: { title: 'Field list' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  component: FieldsLayout,
})

function FieldsLayout() {
  return <Outlet />
}
