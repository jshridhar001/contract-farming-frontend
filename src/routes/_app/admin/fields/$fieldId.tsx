import { createFileRoute } from '@tanstack/react-router'
import { FieldProfilePage } from '@/features/fields/components/field-profile-page'

export const Route = createFileRoute('/_app/admin/fields/$fieldId')({
  staticData: { title: 'Field' },
  component: FieldProfileRoute,
})

function FieldProfileRoute() {
  const { fieldId } = Route.useParams()
  return <FieldProfilePage fieldId={fieldId} />
}
