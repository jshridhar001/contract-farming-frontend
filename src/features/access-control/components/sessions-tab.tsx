import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CircleAlert, Search } from 'lucide-react'
import { DataTable } from '@/components/shared/data-table/data-table'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { isRole } from '@/config/roles'
import { formatNumber } from '@/lib/format'
import { sessionsQueryOptions } from '../api/access-control.queries'
import {
  SESSION_TYPES,
  type AdminSession,
  type RoleSummary,
  type SessionFilters,
  type SessionType,
} from '../api/types'
import { getRoleFilterItems } from '../lib/users'
import type { AccessControlSearch } from '../schemas'
import { getSessionRowId, sessionColumns } from './session-columns'

const ALL_ROLES = 'all'

const TYPE_LABELS: Record<SessionType, string> = {
  all: 'All sessions',
  regular: 'Regular sign-ins',
  impersonation: 'Impersonations',
}

const typeItems = SESSION_TYPES.map((type) => ({ value: type, label: TYPE_LABELS[type] }))

function matchesType(session: AdminSession, type: SessionType) {
  if (type === 'all') return true
  return session.isImpersonation === (type === 'impersonation')
}

function matchesSearch(session: AdminSession, query: string) {
  if (!query) return true
  const needle = query.toLowerCase()
  return [session.user.name, session.user.email, session.ipAddress].some((value) =>
    value?.toLowerCase().includes(needle),
  )
}

type SessionsTabProps = {
  filters: SessionFilters
  roles: ReadonlyArray<RoleSummary>
  onFiltersChange: (next: Partial<AccessControlSearch>) => void
}

export function SessionsTab({ filters, roles, onFiltersChange }: SessionsTabProps) {
  const { data: sessions = [], isPending, isError, error } = useQuery(sessionsQueryOptions())
  const [query, setQuery] = useState('')

  const visible = sessions
    .filter((session) => !filters.role || session.user.role === filters.role)
    .filter((session) => matchesType(session, filters.type))
    .filter((session) => matchesSearch(session, query.trim()))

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
            placeholder="Search name, email or IP"
            aria-label="Search sessions"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </InputGroup>
        <Select
          items={roleItems}
          value={filters.role ?? ALL_ROLES}
          onValueChange={(value) => onFiltersChange({ role: isRole(value) ? value : undefined })}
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
        <Select
          items={typeItems}
          value={filters.type}
          onValueChange={(value) => {
            const type = SESSION_TYPES.find((option) => option === value)
            onFiltersChange({ type: type === 'all' ? undefined : type })
          }}
        >
          <SelectTrigger aria-label="Filter by session type" className="min-w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {typeItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!isPending && (
          <span className="font-secondary text-sm whitespace-nowrap text-muted-foreground tabular-nums sm:ml-auto">
            {formatNumber(visible.length)} of {formatNumber(sessions.length)} active{' '}
            {sessions.length === 1 ? 'session' : 'sessions'}
          </span>
        )}
      </div>

      {isError ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load sessions</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : (
        <DataTable
          columns={sessionColumns}
          data={visible}
          getRowId={getSessionRowId}
          isLoading={isPending}
          emptyMessage={
            sessions.length === 0 ? 'No active sessions.' : 'No active sessions match your filters.'
          }
        />
      )}
    </div>
  )
}
