import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChartNoAxesColumn, CircleAlert, PackageMinus, PackagePlus, Warehouse } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  HistorySheet,
  type HistoryTarget,
} from '@/features/activity-log/components/history-sheet'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { facilityStockQueryOptions, nikasiQueryOptions } from '../api/cold-storage.queries'
import type { FacilityStock, NikasiGatePass } from '../api/types'
import { stockLabel } from '../lib/summary'
import { COLD_STORAGE_TABS, type ColdStorageSearch } from '../schemas'
import { NikasiFormSheet, type NikasiFormTarget, type NikasiPreset } from './nikasi-form-sheet'
import { NikasiTab } from './nikasi-tab'
import { OverviewTab } from './overview-tab'
import { StockFormSheet, type StockFormTarget } from './stock-form-sheet'
import { StockTab } from './stock-tab'

type ColdStoragePageProps = {
  search: ColdStorageSearch
  onSearchChange: (patch: ColdStorageSearch) => void
}

export function ColdStoragePage({ search, onSearchChange }: ColdStoragePageProps) {
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)
  const [stockTarget, setStockTarget] = useState<StockFormTarget | null>(null)
  const [nikasiTarget, setNikasiTarget] = useState<NikasiFormTarget | null>(null)
  const [historyTarget, setHistoryTarget] = useState<HistoryTarget | null>(null)

  const showHistory = (noun: string, record: FacilityStock | NikasiGatePass) =>
    setHistoryTarget({
      module: 'cold-storage',
      entityId: record.id,
      noun,
      name: `${record.facility.name} · ${stockLabel(record)}`,
    })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Cold storage"
        description={
          season && !season.isActive
            ? `Season ${selectedSeason} is inactive, so stock can be viewed but not changed.`
            : `Seed held in cold storage and taken out on nikasi gate passes in season ${selectedSeason}.`
        }
        actions={
          <>
            <Button
              variant="outline"
              disabled={!season?.isActive}
              onClick={() => setStockTarget({ mode: 'create' })}
            >
              <PackagePlus aria-hidden />
              Add stock
            </Button>
            <Button
              disabled={!season?.isActive}
              onClick={() => setNikasiTarget({ mode: 'create', preset: {} })}
            >
              <PackageMinus aria-hidden />
              New nikasi
            </Button>
          </>
        }
      />
      <SeasonGate missingDescription="Cold storage stock belongs to a season. Create the season to start recording it.">
        {(current) => (
          <SeasonColdStorage
            season={current}
            search={search}
            onSearchChange={onSearchChange}
            onNewNikasi={(preset) => setNikasiTarget({ mode: 'create', preset })}
            onEditStock={(stock) => setStockTarget({ mode: 'edit', stock })}
            onEditNikasi={(pass) => setNikasiTarget({ mode: 'edit', pass })}
            onStockHistory={(stock) => showHistory('Stock line', stock)}
            onNikasiHistory={(pass) => showHistory('Gate pass', pass)}
          />
        )}
      </SeasonGate>

      {season && (
        <>
          <StockFormSheet
            target={stockTarget}
            season={season}
            onClose={() => setStockTarget(null)}
          />
          <NikasiFormSheet
            target={nikasiTarget}
            season={season}
            onClose={() => setNikasiTarget(null)}
          />
        </>
      )}
      <HistorySheet target={historyTarget} onClose={() => setHistoryTarget(null)} />
    </div>
  )
}

type SeasonColdStorageProps = ColdStoragePageProps & {
  season: Season
  onNewNikasi: (preset: NikasiPreset) => void
  onEditStock: (stock: FacilityStock) => void
  onEditNikasi: (pass: NikasiGatePass) => void
  onStockHistory: (stock: FacilityStock) => void
  onNikasiHistory: (pass: NikasiGatePass) => void
}

function SeasonColdStorage({
  season,
  search,
  onSearchChange,
  onNewNikasi,
  onEditStock,
  onEditNikasi,
  onStockHistory,
  onNikasiHistory,
}: SeasonColdStorageProps) {
  const stocks = useQuery(facilityStockQueryOptions(season.id))
  const passes = useQuery(nikasiQueryOptions(season.id))
  const viewKey = `cold-storage:${season.id}`

  if (!stocks.data || !passes.data) {
    const error = stocks.error ?? passes.error
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading cold storage">
          <Skeleton className="h-9 w-72" />
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      )
    }
    const isFetching = stocks.isFetching || passes.isFetching
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load cold storage</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => {
            void stocks.refetch()
            void passes.refetch()
          }}
        >
          {isFetching ? 'Trying again…' : 'Try again'}
        </Button>
      </div>
    )
  }

  return (
    <Tabs
      value={search.tab ?? 'overview'}
      onValueChange={(value) => {
        const next = COLD_STORAGE_TABS.find((candidate) => candidate === value)
        if (next) onSearchChange({ tab: next === 'overview' ? undefined : next })
      }}
      className="gap-4"
    >
      <TabsList className="w-full sm:w-fit">
        <TabsTrigger value="overview" className="px-3">
          <ChartNoAxesColumn aria-hidden />
          Overview
        </TabsTrigger>
        <TabsTrigger value="stock" className="px-3">
          <Warehouse aria-hidden />
          Stock
        </TabsTrigger>
        <TabsTrigger value="nikasi" className="px-3">
          <PackageMinus aria-hidden />
          Nikasi
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="min-w-0">
        <OverviewTab
          season={season}
          viewKey={`${viewKey}:overview`}
          stocks={stocks.data}
          passes={passes.data}
          onNewNikasi={onNewNikasi}
        />
      </TabsContent>
      <TabsContent value="stock" className="min-w-0">
        <StockTab
          season={season}
          viewKey={`${viewKey}:stock`}
          stocks={stocks.data}
          onNewNikasi={onNewNikasi}
          onEdit={onEditStock}
          onHistory={onStockHistory}
        />
      </TabsContent>
      <TabsContent value="nikasi" className="min-w-0">
        <NikasiTab
          season={season}
          viewKey={`${viewKey}:nikasi`}
          passes={passes.data}
          onEdit={onEditNikasi}
          onHistory={onNikasiHistory}
        />
      </TabsContent>
    </Tabs>
  )
}
