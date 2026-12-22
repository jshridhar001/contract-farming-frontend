import { useSuspenseQuery } from '@tanstack/react-query'
import { PackageCheck, PackageOpen, Scale, Timer } from 'lucide-react'
import { DataTable } from '@/components/shared/data-table/data-table'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatNumber } from '@/lib/format'
import { useSelectedSeason } from '@/stores/session-store'
import { settlementsDashboardQueryOptions } from '../api/dashboard.queries'
import {
  getIncomingRowId,
  getParticularRowId,
  incomingColumns,
  particularColumns,
} from './settlements-columns'

export function SettlementsDashboard() {
  const season = useSelectedSeason()
  const { data } = useSuspenseQuery(settlementsDashboardQueryOptions(season))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description={`Incoming, grading and finance for season ${data.season}.`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Incoming gate passes"
          value={formatNumber(data.stats.incomingPasses)}
          hint={`${formatNumber(data.stats.bagsReceived)} bags received`}
          icon={PackageOpen}
        />
        <StatCard
          label="Awaiting grading"
          value={formatNumber(data.stats.notGraded)}
          hint="Incoming passes not yet graded"
          icon={Timer}
        />
        <StatCard
          label="Net weight received"
          value={`${formatNumber(Math.round(data.stats.netWeightKg / 100))} qtl`}
          hint={`${formatNumber(data.stats.netWeightKg)} kg`}
          icon={Scale}
        />
        <StatCard
          label="Grading gate passes"
          value={formatNumber(data.stats.gradingPasses)}
          hint="Graded into seed sizes and bag types"
          icon={PackageCheck}
        />
      </div>

      <section className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-base font-medium">Awaiting grading</h2>
          <p className="text-sm text-muted-foreground">
            Incoming gate passes with status not graded.
          </p>
        </div>
        <DataTable
          columns={incomingColumns}
          data={data.notGraded}
          getRowId={getIncomingRowId}
          emptyMessage="Every incoming gate pass has been graded."
        />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Grading allocation</CardTitle>
            <CardDescription>How much graded stock has been allocated.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col divide-y">
              {data.allocation.map((row) => (
                <li
                  key={row.status}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <StatusBadge status={row.status} />
                  <span className="font-secondary text-sm tabular-nums">
                    <span className="font-medium">{formatNumber(row.passes)}</span>{' '}
                    <span className="text-muted-foreground">
                      passes · {formatNumber(row.bags)} bags
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <section className="flex min-w-0 flex-col gap-3 lg:col-span-3">
          <div className="flex flex-col gap-1">
            <h2 className="font-heading text-base font-medium">Finance particulars</h2>
            <p className="text-sm text-muted-foreground">
              Charges applied in the season's finance report.
            </p>
          </div>
          <DataTable
            columns={particularColumns}
            data={data.particulars}
            getRowId={getParticularRowId}
            emptyMessage="No finance particulars configured for this season."
          />
        </section>
      </div>
    </div>
  )
}
