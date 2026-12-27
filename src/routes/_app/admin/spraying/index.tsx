import { createFileRoute } from '@tanstack/react-router'
import { SprayingPage } from '@/features/spraying/components/spraying-page'

export const Route = createFileRoute('/_app/admin/spraying/')({
  component: SprayingPage,
})
