import { createFileRoute } from '@tanstack/react-router'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'

export const Route = createFileRoute('/_app/admin/dispatch')({
  staticData: { title: 'Seed dispatch' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
})
