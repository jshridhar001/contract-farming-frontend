import { useState } from 'react'
import { Search } from 'lucide-react'
import { DataTable } from '@/components/shared/data-table/data-table'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatNumber } from '@/lib/format'
import type { AdminUser, RoleSummary } from '../api/types'
import { getRoleFilterItems } from '../lib/users'
import { getUserRowId, userColumns } from './user-columns'

const ALL_ROLES = 'all'

type UsersTabProps = {
  users: ReadonlyArray<AdminUser>
  roles: ReadonlyArray<RoleSummary>
}

function matchesSearch(user: AdminUser, query: string) {
  if (!query) return true
  const needle = query.toLowerCase()
  return user.name.toLowerCase().includes(needle) || user.email.toLowerCase().includes(needle)
}

export function UsersTab({ users, roles }: UsersTabProps) {
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>(ALL_ROLES)

  const visible = users
    .filter((user) => roleFilter === ALL_ROLES || user.role === roleFilter)
    .filter((user) => matchesSearch(user, query.trim()))
    .toSorted((a, b) => a.name.localeCompare(b.name))

  const roleItems = getRoleFilterItems(roles, ALL_ROLES)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <InputGroup className="sm:max-w-xs">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder="Search name or email"
            aria-label="Search users"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </InputGroup>
        <Select
          items={roleItems}
          value={roleFilter}
          onValueChange={(value) => {
            if (typeof value === 'string') setRoleFilter(value)
          }}
        >
          <SelectTrigger aria-label="Filter by role" className="w-full sm:w-72">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="w-auto min-w-(--anchor-width)">
            {roleItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="font-secondary text-sm text-muted-foreground tabular-nums sm:ml-auto">
          {formatNumber(visible.length)} of {formatNumber(users.length)} users
        </span>
      </div>

      <DataTable
        columns={userColumns}
        data={visible}
        getRowId={getUserRowId}
        emptyMessage={
          users.length === 0 ? 'No staff accounts yet.' : 'No users match your filters.'
        }
      />
    </div>
  )
}
