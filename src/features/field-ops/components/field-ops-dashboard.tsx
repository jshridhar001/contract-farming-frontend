import { useSuspenseQuery } from '@tanstack/react-query'
import { CalendarOff, ListChecks, Tractor, UserCheck } from 'lucide-react'
import { DataTable } from '@/components/shared/data-table/data-table'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress, ProgressLabel } from '@/components/ui/progress'
import { formatDate, formatNumber } from '@/lib/format'
import { useSelectedSeason } from '@/stores/session-store'
import { fieldOpsDashboardQueryOptions } from '../api/dashboard.queries'
import { getOfficerRowId, officerColumns } from './officer-columns'

export function FieldOpsDashboard() {
  const season = useSelectedSeason()
  const { data } = useSuspenseQuery(fieldOpsDashboardQueryOptions(season))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description={`Field officers, plantations and tasks for season ${data.season}.`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Present today"
          value={`${data.stats.presentToday} / ${data.stats.officers}`}
          hint="Officers checked in"
          icon={UserCheck}
        />
        <StatCard
          label="Overdue tasks"
          value={formatNumber(data.stats.overdueTasks)}
          hint="Open and past their due date"
          icon={ListChecks}
        />
        <StatCard
          label="Plantations"
          value={formatNumber(data.stats.plantations)}
          hint="Sowings recorded this season"
          icon={Tractor}
        />
        <StatCard
          label="Leave requests"
          value={formatNumber(data.stats.pendingLeave)}
          hint="Awaiting review"
          icon={CalendarOff}
        />
      </div>

      <section className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-base font-medium">Officers today</h2>
          <p className="text-sm text-muted-foreground">Attendance and distance travelled.</p>
        </div>
        <DataTable
          columns={officerColumns}
          data={data.officersToday}
          getRowId={getOfficerRowId}
          emptyMessage="No field officers assigned."
        />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Overdue tasks by officer</CardTitle>
            <CardDescription>Share of each officer's open tasks that are overdue.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {data.overdueByOfficer.map((officer) => (
              <Progress key={officer.officerId} value={(officer.overdue / officer.open) * 100}>
                <ProgressLabel>{officer.name}</ProgressLabel>
                <span className="ml-auto font-secondary text-sm text-muted-foreground tabular-nums">
                  {officer.overdue} of {officer.open}
                </span>
              </Progress>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pending leave requests</CardTitle>
            <CardDescription>The first 4 days each month are paid.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col divide-y">
              {data.leaveRequests.map((leave) => (
                <li
                  key={leave.id}
                  className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="font-medium">{leave.officer}</span>
                    <span className="truncate text-sm text-muted-foreground">{leave.reason}</span>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status="PENDING" />
                    <span className="font-secondary text-xs text-muted-foreground tabular-nums">
                      {formatDate(leave.fromDate)}
                      {leave.days > 1 && ` – ${formatDate(leave.toDate)}`} · {leave.days}{' '}
                      {leave.days === 1 ? 'day' : 'days'}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
