import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { AppTopbar } from '@/components/layout/app-topbar'
import { ImpersonationBanner } from '@/components/layout/impersonation-banner'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { sessionQueryOptions } from '@/features/auth/api/auth.queries'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'
import { useSetSidebarOpen, useSidebarOpen } from '@/stores/ui-store'

export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context, location }) => {
    const session = await context.queryClient.query(sessionQueryOptions())
    if (!session) {
      throw redirect({ to: '/login', search: { redirect: location.href } })
    }
    return { session }
  },
  // Prefetch never throws, so a seasons outage leaves the switcher empty instead of the whole app.
  loader: ({ context }) => context.queryClient.prefetchQuery(seasonsQueryOptions()),
  component: AppLayout,
})

function AppLayout() {
  const session = Route.useRouteContext({ select: (context) => context.session })
  const sidebarOpen = useSidebarOpen()
  const setSidebarOpen = useSetSidebarOpen()

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <AppSidebar user={session} />
      <SidebarInset className="min-w-0">
        {session.impersonatedBy && <ImpersonationBanner user={session} />}
        <AppTopbar />
        <div className="flex min-w-0 flex-1 flex-col p-4 md:p-6">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
