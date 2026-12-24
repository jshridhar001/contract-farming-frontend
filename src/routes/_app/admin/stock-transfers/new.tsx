import { createFileRoute } from '@tanstack/react-router'
import { NewTransferPage } from '@/features/stock-transfers/components/create/new-transfer-page'

export const Route = createFileRoute('/_app/admin/stock-transfers/new')({
  staticData: { title: 'New transfer' },
  component: NewTransferPage,
})
