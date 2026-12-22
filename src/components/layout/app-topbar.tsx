import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'
import type { SessionUser } from '@/stores/session-store'
import { AppBreadcrumbs } from './app-breadcrumbs'
import { DevRoleSwitcher } from './dev-role-switcher'
import { SeasonSwitcher } from './season-switcher'

export function AppTopbar({ user }: { user: SessionUser }) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 data-vertical:h-4 data-vertical:self-center" />
      <div className="min-w-0 flex-1">
        <AppBreadcrumbs />
      </div>
      <div className="flex items-center gap-2">
        <SeasonSwitcher />
        {import.meta.env.DEV && <DevRoleSwitcher role={user.role} />}
        <Button variant="ghost" size="icon" aria-label="Notifications">
          <Bell />
        </Button>
      </div>
    </header>
  )
}
