import { createFileRoute } from '@tanstack/react-router'
import {
  SESSIONS_PAGE_SIZE,
  rolesQueryOptions,
  sessionsQueryOptions,
  usersQueryOptions,
} from '@/features/access-control/api/access-control.queries'
import { AccessControlPage } from '@/features/access-control/components/access-control-page'
import { accessControlSearchSchema } from '@/features/access-control/schemas'

export const Route = createFileRoute('/_app/admin/access-control')({
  validateSearch: accessControlSearchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    const { queryClient } = context
    await Promise.all([
      queryClient.query(usersQueryOptions()),
      queryClient.query(rolesQueryOptions()),
      deps.tab === 'sessions'
        ? queryClient.query(
            sessionsQueryOptions({
              page: deps.page ?? 1,
              pageSize: deps.pageSize ?? SESSIONS_PAGE_SIZE,
              role: deps.role,
              type: deps.type ?? 'all',
            }),
          )
        : undefined,
    ])
  },
  staticData: { title: 'Access control' },
  component: AccessControlRoute,
})

function AccessControlRoute() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const currentUserId = Route.useRouteContext({ select: (context) => context.session.id })

  return (
    <AccessControlPage
      search={search}
      currentUserId={currentUserId}
      onSearchChange={(next) =>
        void navigate({ search: (previous) => ({ ...previous, ...next }), replace: true })
      }
    />
  )
}
