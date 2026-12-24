import { Link, useMatchRoute } from '@tanstack/react-router'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import type { NavGroup } from '@/config/navigation'
import { usePageSearches } from '@/stores/view-state-store'

export function NavMain({ groups }: { groups: NavGroup[] }) {
  const matchRoute = useMatchRoute()
  const { isMobile, setOpenMobile } = useSidebar()
  const pageSearches = usePageSearches()

  return groups.map((group, index) => (
    <SidebarGroup key={group.label ?? index}>
      {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
      <SidebarMenu>
        {group.items.map(({ title, icon: Icon, to }) => (
          <SidebarMenuItem key={title}>
            {to ? (
              <SidebarMenuButton
                tooltip={title}
                isActive={Boolean(matchRoute({ to, fuzzy: true }))}
                render={
                  <Link
                    to={to}
                    search={pageSearches[to]}
                    onClick={() => isMobile && setOpenMobile(false)}
                  />
                }
              >
                <Icon />
                <span>{title}</span>
              </SidebarMenuButton>
            ) : (
              <>
                <SidebarMenuButton disabled aria-disabled="true" tooltip={`${title} (coming soon)`}>
                  <Icon />
                  <span>{title}</span>
                </SidebarMenuButton>
                <SidebarMenuBadge className="text-muted-foreground">Soon</SidebarMenuBadge>
              </>
            )}
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  ))
}
