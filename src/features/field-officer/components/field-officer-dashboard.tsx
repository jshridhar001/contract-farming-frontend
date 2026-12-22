import { useSuspenseQuery } from '@tanstack/react-query'
import { ClipboardCheck, MapPin, TriangleAlert, Users } from 'lucide-react'
import { DataTable } from '@/components/shared/data-table/data-table'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { formatDecimal, formatNumber } from '@/lib/format'
import { useSelectedSeason } from '@/stores/session-store'
import { fieldOfficerDashboardQueryOptions } from '../api/dashboard.queries'
import { isTaskOpen, isTaskOverdue } from '../lib/tasks'
import { AttendanceCard } from './attendance-card'
import { TaskList } from './task-list'
import { getVisitRowId, visitColumns } from './visit-columns'

export function FieldOfficerDashboard() {
  const season = useSelectedSeason()
  const { data } = useSuspenseQuery(fieldOfficerDashboardQueryOptions(season))

  const openTasks = data.tasks
    .filter(isTaskOpen)
    .toSorted(
      (a, b) =>
        Number(isTaskOverdue(b)) - Number(isTaskOverdue(a)) || a.dueDate.localeCompare(b.dueDate),
    )
  const overdueCount = openTasks.filter((task) => isTaskOverdue(task)).length

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="My day" description={`Your farmers and field work for season ${data.season}.`} />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Assigned farmers" value={formatNumber(data.stats.assignedFarmers)} icon={Users} />
        <StatCard
          label="Fields"
          value={formatNumber(data.stats.fields)}
          hint={`${formatDecimal(data.stats.acres)} acres`}
          icon={MapPin}
        />
        <StatCard
          label="Open tasks"
          value={formatNumber(openTasks.length)}
          hint={`${overdueCount} overdue`}
          icon={TriangleAlert}
        />
        <StatCard
          label="Visits this month"
          value={formatNumber(data.stats.visitsThisMonth)}
          icon={ClipboardCheck}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <AttendanceCard />
        <div className="lg:col-span-2">
          <TaskList tasks={openTasks} />
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-base font-medium">Recent field visits</h2>
          <p className="text-sm text-muted-foreground">Visits you recorded in the last week.</p>
        </div>
        <DataTable
          columns={visitColumns}
          data={data.visits}
          getRowId={getVisitRowId}
          emptyMessage="No visits recorded yet."
        />
      </div>
    </div>
  )
}
