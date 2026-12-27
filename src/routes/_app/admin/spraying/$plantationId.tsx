import { createFileRoute } from '@tanstack/react-router'
import { SpraySchedulePage } from '@/features/spraying/components/spray-schedule-page'

export const Route = createFileRoute('/_app/admin/spraying/$plantationId')({
  staticData: { title: 'Spray schedule' },
  component: SprayScheduleRoute,
})

function SprayScheduleRoute() {
  const { plantationId } = Route.useParams()
  return <SpraySchedulePage plantationId={plantationId} />
}
