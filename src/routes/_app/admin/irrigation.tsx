import { createFileRoute } from '@tanstack/react-router'
import { IrrigationsPage } from '@/features/irrigation/components/irrigations-page'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'

export const Route = createFileRoute('/_app/admin/irrigation')({
  staticData: { title: 'Irrigation' },
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  component: IrrigationsPage,
})
