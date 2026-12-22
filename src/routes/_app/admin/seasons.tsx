import { createFileRoute } from '@tanstack/react-router'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'
import { SeasonsPage } from '@/features/seasons/components/seasons-page'

export const Route = createFileRoute('/_app/admin/seasons')({
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  staticData: { title: 'Seasons' },
  component: SeasonsPage,
})
