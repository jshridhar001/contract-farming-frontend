import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { FlaskConical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { isRole, ROLE_LABELS, ROLES, type Role } from '@/config/roles'
import { switchMockRole } from '@/features/auth/api/auth.mutations'

export function DevRoleSwitcher({ role }: { role: Role }) {
  const router = useRouter()
  const queryClient = useQueryClient()

  const handleChange = async (value: unknown) => {
    if (!isRole(value) || value === role) return
    switchMockRole(queryClient, value)
    await router.navigate({ to: '/dashboard' })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" size="sm" aria-label="Switch preview role" />}
      >
        <FlaskConical aria-hidden />
        <span className="hidden md:inline">Preview role</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Preview as (dev only)</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={role} onValueChange={handleChange}>
            {ROLES.map((option) => (
              <DropdownMenuRadioItem key={option} value={option}>
                {ROLE_LABELS[option]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
