import { createFileRoute } from '@tanstack/react-router'
import { FieldsPage } from '@/features/fields/components/fields-page'

export const Route = createFileRoute('/_app/admin/fields/')({
  component: FieldsPage,
})
