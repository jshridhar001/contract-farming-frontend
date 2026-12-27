import { createFileRoute, Outlet } from '@tanstack/react-router'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'

export const Route = createFileRoute('/_app/admin/spraying')({
  staticData: { title: 'Spraying' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  component: SprayingLayout,
})

function SprayingLayout() {
  return <Outlet />
}
