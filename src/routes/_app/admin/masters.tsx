import { createFileRoute } from '@tanstack/react-router'
import { MastersPage } from '@/features/masters/components/masters-page'
import { DEFAULT_MASTER_TAB, mastersSearchSchema } from '@/features/masters/schemas'

export const Route = createFileRoute('/_app/admin/masters')({
  validateSearch: mastersSearchSchema,
  staticData: { title: 'Masters' },
  component: MastersRoute,
})

function MastersRoute() {
  const { tab } = Route.useSearch()
  const navigate = Route.useNavigate()

  return (
    <MastersPage
      tab={tab}
      onTabChange={(next) =>
        void navigate({
          search: { tab: next === DEFAULT_MASTER_TAB ? undefined : next },
          replace: true,
        })
      }
    />
  )
}
