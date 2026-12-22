import { useSuspenseQuery } from '@tanstack/react-query'
import { ClipboardList, FileSignature, Truck, Users } from 'lucide-react'
import { DataTable } from '@/components/shared/data-table/data-table'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress, ProgressLabel } from '@/components/ui/progress'
import { formatDecimal, formatNumber } from '@/lib/format'
import { useSelectedSeason } from '@/stores/session-store'
import { adminDashboardQueryOptions } from '../api/dashboard.queries'
import { activityColumns, getActivityRowId } from './activity-columns'

export function AdminDashboard() {
  const season = useSelectedSeason()
  const { data } = useSuspenseQuery(adminDashboardQueryOptions(season))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description={`Programme overview for season ${data.season}.`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Farmers on roster"
          value={formatNumber(data.stats.rosterFarmers)}
          hint="Selected for this season"
          icon={Users}
        />
        <StatCard
          label="Contracted acres"
          value={formatDecimal(data.stats.contractedAcres)}
          hint="Acre and bag contracts combined"
          icon={FileSignature}
        />
        <StatCard
          label="Bags dispatched"
          value={formatNumber(data.stats.bagsDispatched)}
          hint="Excludes cancelled dispatches"
          icon={Truck}
        />
        <StatCard
          label="Pending requisitions"
          value={formatNumber(data.stats.pendingRequisitions)}
          hint="Awaiting approval"
          icon={ClipboardList}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-1">
          <CardHeader>
            <CardTitle>Season progress</CardTitle>
            <CardDescription>From contract to grading.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {data.stages.map((stage) => (
              <Progress key={stage.key} value={stage.percent}>
                <ProgressLabel>{stage.label}</ProgressLabel>
                <span className="ml-auto font-secondary text-sm text-muted-foreground tabular-nums">
                  {stage.percent}%
                </span>
              </Progress>
            ))}
          </CardContent>
        </Card>

        <div className="flex min-w-0 flex-col gap-3 xl:col-span-2">
          <div className="flex flex-col gap-1">
            <h2 className="font-heading text-base font-medium">Recent activity</h2>
            <p className="text-sm text-muted-foreground">Latest changes across all modules.</p>
          </div>
          <DataTable
            columns={activityColumns}
            data={data.activity}
            getRowId={getActivityRowId}
            pageSize={6}
            emptyMessage="No activity recorded this season."
          />
        </div>
      </div>
    </div>
  )
}
