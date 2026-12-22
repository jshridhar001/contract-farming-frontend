import { useSuspenseQuery } from '@tanstack/react-query'
import { ClipboardList, Repeat, Truck, Warehouse } from 'lucide-react'
import { DataTable } from '@/components/shared/data-table/data-table'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateTime, formatNumber } from '@/lib/format'
import { useSelectedSeason } from '@/stores/session-store'
import { seedSupplyDashboardQueryOptions } from '../api/dashboard.queries'
import {
  getRequisitionRowId,
  getStockRowId,
  requisitionColumns,
  stockColumns,
} from './seed-supply-columns'

export function SeedSupplyDashboard() {
  const season = useSelectedSeason()
  const { data } = useSuspenseQuery(seedSupplyDashboardQueryOptions(season))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description={`Seed supply for season ${data.season}: requisitions, cold storage and dispatch.`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Pending requisitions"
          value={formatNumber(data.stats.pendingRequisitions)}
          hint={`${formatNumber(data.stats.pendingBags)} bags requested`}
          icon={ClipboardList}
        />
        <StatCard
          label="Bags in cold storage"
          value={formatNumber(data.stats.bagsInStorage)}
          hint="Current bags across facilities"
          icon={Warehouse}
        />
        <StatCard
          label="Trucks in transit"
          value={formatNumber(data.stats.trucksInTransit)}
          hint="Dispatched, not yet delivered"
          icon={Truck}
        />
        <StatCard
          label="Stock transfers"
          value={formatNumber(data.stats.transfersThisWeek)}
          hint="Farmer to farmer, this week"
          icon={Repeat}
        />
      </div>

      <section className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-base font-medium">Requisitions</h2>
          <p className="text-sm text-muted-foreground">Upcoming deliveries, soonest first.</p>
        </div>
        <DataTable
          columns={requisitionColumns}
          data={data.requisitions}
          getRowId={getRequisitionRowId}
          pageSize={5}
          emptyMessage="No requisitions for this season."
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="flex min-w-0 flex-col gap-3 xl:col-span-2">
          <div className="flex flex-col gap-1">
            <h2 className="font-heading text-base font-medium">Cold storage stock</h2>
            <p className="text-sm text-muted-foreground">
              Current bags = initial bags − bags removed on nikasi gate passes.
            </p>
          </div>
          <DataTable
            columns={stockColumns}
            data={data.stock}
            getRowId={getStockRowId}
            emptyMessage="No stock recorded for this season."
          />
        </section>

        <Card>
          <CardHeader>
            <CardTitle>In transit</CardTitle>
            <CardDescription>Trucks on the way to farmers.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col divide-y">
              {data.inTransit.map((dispatch) => (
                <li
                  key={dispatch.id}
                  className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="font-secondary font-medium tabular-nums">
                      {dispatch.truckNumber}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {dispatch.gatePassNumber} · {dispatch.farmers}{' '}
                      {dispatch.farmers === 1 ? 'farmer' : 'farmers'}
                    </span>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status="IN_TRANSIT" />
                    <span className="font-secondary text-xs text-muted-foreground tabular-nums">
                      {formatNumber(dispatch.bags)} bags · {formatDateTime(dispatch.dispatchedAt)}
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
