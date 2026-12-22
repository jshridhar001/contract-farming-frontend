import { useQuery } from '@tanstack/react-query'
import { CircleAlert } from 'lucide-react'
import { DataTable } from '@/components/shared/data-table/data-table'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { isRole } from '@/config/roles'
import { formatNumber } from '@/lib/format'
import {
  SESSIONS_PAGE_SIZE,
  SESSIONS_PAGE_SIZE_OPTIONS,
  sessionsQueryOptions,
} from '../api/access-control.queries'
import { SESSION_TYPES, type RoleSummary, type SessionFilters, type SessionType } from '../api/types'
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

type SessionsTabProps = {
  filters: SessionFilters
  roles: ReadonlyArray<RoleSummary>
  onFiltersChange: (next: Partial<AccessControlSearch>) => void
}

export function SessionsTab({ filters, roles, onFiltersChange }: SessionsTabProps) {
  const { data, isPending, isError, error, isPlaceholderData } = useQuery(
    sessionsQueryOptions(filters),
  )

  const roleItems = getRoleFilterItems(roles, ALL_ROLES)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Select
          items={roleItems}
          value={filters.role ?? ALL_ROLES}
          onValueChange={(value) =>
            onFiltersChange({ role: isRole(value) ? value : undefined, page: undefined })
          }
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
            onFiltersChange({ type: type === 'all' ? undefined : type, page: undefined })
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
        {data && (
          <span className="font-secondary text-sm text-muted-foreground tabular-nums sm:ml-auto">
            {formatNumber(data.pagination.total)} active{' '}
            {data.pagination.total === 1 ? 'session' : 'sessions'}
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
        <div className={isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}>
          <DataTable
            columns={sessionColumns}
            data={data?.items ?? []}
            getRowId={getSessionRowId}
            isLoading={isPending}
            emptyMessage="No active sessions match your filters."
            serverPagination={
              data && {
                ...data.pagination,
                pageSize: filters.pageSize,
                onPageChange: (page) => onFiltersChange({ page: page === 1 ? undefined : page }),
                onPageSizeChange: (pageSize) =>
                  onFiltersChange({
                    pageSize: pageSize === SESSIONS_PAGE_SIZE ? undefined : pageSize,
                    page: undefined,
                  }),
                pageSizeOptions: SESSIONS_PAGE_SIZE_OPTIONS,
              }
            }
          />
        </div>
      )}
    </div>
  )
}
