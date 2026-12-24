import { createFileRoute } from '@tanstack/react-router'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'

export const Route = createFileRoute('/_app/admin/stock-transfers')({
  staticData: { title: 'Stock transfers' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
})
