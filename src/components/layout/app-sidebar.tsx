import { Link } from '@tanstack/react-router'
import { BrandMark } from '@/components/shared/brand-logo'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar'
import { NAVIGATION } from '@/config/navigation'
import { AREA_HOME, AREA_LABELS, getAreaForRole } from '@/config/roles'
import type { SessionUser } from '@/stores/session-store'
import { NavMain } from './nav-main'
import { NavUser } from './nav-user'

export function AppSidebar({ user }: { user: SessionUser }) {
  const area = getAreaForRole(user.role)

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link to={AREA_HOME[area]} />}>
              <BrandMark />
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-heading font-semibold">Bhatti Agritech</span>
                <span className="truncate text-xs text-muted-foreground">{AREA_LABELS[area]}</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain groups={NAVIGATION[area]} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
