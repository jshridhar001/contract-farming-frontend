import { QueryClientProvider } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'
import { NotFound } from '@/components/shared/not-found'
import { RouteError } from '@/components/shared/route-error'
import { RoutePending } from '@/components/shared/route-pending'
import { authKeys } from '@/features/auth/api/auth.queries'
import { onUnauthorized } from '@/lib/api-client'
import { queryClient } from '@/lib/query-client'
import { clearRememberedViews } from '@/stores/view-state-store'
import { routeTree } from './routeTree.gen'

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  // Router's own preload cache would otherwise override Query's staleTime
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
  defaultErrorComponent: RouteError,
  defaultNotFoundComponent: NotFound,
  defaultPendingComponent: RoutePending,
  Wrap: ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  ),
})

onUnauthorized(() => {
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== authKeys.all[0] })
  queryClient.setQueryData(authKeys.session(), null)
  clearRememberedViews()
  const { pathname, href } = router.state.location
  if (pathname !== '/login') {
    void router.navigate({ to: '/login', search: { redirect: href } })
  }
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
  interface StaticDataRouteOption {
    /** Shown in breadcrumbs and page titles. */
    title?: string
  }
}
