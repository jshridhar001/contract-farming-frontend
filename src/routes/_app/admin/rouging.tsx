import { createFileRoute } from '@tanstack/react-router'
import { RougingsPage } from '@/features/rouging/components/rougings-page'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'

export const Route = createFileRoute('/_app/admin/rouging')({
  staticData: { title: 'Rouging' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  component: RougingsPage,
})
