import { useState } from 'react'
import { CalendarDays, Check, Inbox, Search, X } from 'lucide-react'
import { DataTablePagination } from '@/components/shared/data-table/data-table-pagination'
import { SegmentedControl } from '@/components/shared/segmented-control'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { localDayKey } from '@/features/farmers/components/farmer-table/labels'
import { OptionSelect } from '@/features/seed-contracts/components/summary-filters-bar'
import { ALL, optionsOf } from '@/features/seed-contracts/lib/filters'
import { formatDate, formatDecimal, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import {
  acresOfLines,
  type DispatchableRequisition,
  type DispatchLoad,
  type DispatchMasters,
} from '../../lib/dispatchable'
import { bagsOf } from '../../lib/summary'
import { QuantitySheet } from './quantity-sheet'

const UNIT_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'ACRES', label: 'Acres' },
  { value: 'BAGS', label: 'Bags' },
] as const
type UnitFilter = (typeof UNIT_FILTERS)[number]['value']

const SORTS = [
  { value: 'farmer', label: 'Farmer A to Z' },
  { value: 'remaining', label: 'Most remaining' },
  { value: 'newest', label: 'Newest first' },
] as const
type Sort = (typeof SORTS)[number]['value']

const COMPARE: Record<Sort, (a: DispatchableRequisition, b: DispatchableRequisition) => number> = {
  farmer: (a, b) => a.farmer.name.localeCompare(b.farmer.name),
  remaining: (a, b) => b.remaining - a.remaining,
  newest: (a, b) => b.requisitionDate.localeCompare(a.requisitionDate),
}

const remainingLabel = ({ unit, remaining }: DispatchableRequisition) =>
  unit === 'ACRES' ? `${formatDecimal(remaining)} acres` : `${formatNumber(remaining)} bags`

/** "G2 · 40-52 · 190, G3 · 40-52 · 38 (6.00 acres)" */
function loadSummary({ requisition, lines }: DispatchLoad) {
  const batches = lines
    .map(({ generation, seedSize, bags }) =>
      [generation.name, seedSize.name, formatNumber(bags)].join(' · '),
    )
    .join(', ')
  return requisition.unit === 'ACRES'
    ? `${batches} (${formatDecimal(acresOfLines(lines))} acres)`
    : batches
}

type RequisitionsStepProps = {
  season: string
  requisitions: DispatchableRequisition[]
  masters: DispatchMasters
  loads: DispatchLoad[]
  onLoadsChange: (loads: DispatchLoad[]) => void
  onNext: () => void
}

export function RequisitionsStep({
  season,
  requisitions,
  masters,
  loads,
  onLoadsChange,
  onNext,
}: RequisitionsStepProps) {
  const [search, setSearch] = useState('')
  const [varietyId, setVarietyId] = useState(ALL)
  const [unit, setUnit] = useState<UnitFilter>('all')
  const [sort, setSort] = useState<Sort>('farmer')
  const [isDueToday, setIsDueToday] = useState(false)
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
  const [target, setTarget] = useState<DispatchableRequisition | null>(null)

  const [today] = useState(() => localDayKey(new Date().toISOString()))
  const dueToday = requisitions.filter((row) => row.requestedDeliveryDate === today).length
  const loadOf = (id: string) => loads.find(({ requisition }) => requisition.id === id)
  const totalBags = bagsOf(loads.flatMap(({ lines }) => lines))

  const term = search.trim().toLowerCase()
  const rows = requisitions
    .filter(
      (row) =>
        (varietyId === ALL || row.variety.id === varietyId) &&
        (unit === 'all' || row.unit === unit) &&
        (!isDueToday || row.requestedDeliveryDate === today) &&
        [row.farmer.name, row.farmer.accountNumber, row.variety.name, row.remarks ?? '']
          .join(' ')
          .toLowerCase()
          .includes(term),
    )
    .sort(COMPARE[sort])

  const { pageSize } = pagination
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const pageIndex = Math.min(pagination.pageIndex, pageCount - 1)
  const page = rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize)

  /** Every filter starts again from the first page. */
  const filterWith = (apply: () => void) => {
    apply()
    setPagination((current) => ({ ...current, pageIndex: 0 }))
  }
  const isFiltered = term !== '' || varietyId !== ALL || unit !== 'all' || isDueToday
  const clearFilters = () =>
    filterWith(() => {
      setSearch('')
      setVarietyId(ALL)
      setUnit('all')
      setIsDueToday(false)
    })

  const remove = (id: string) =>
    onLoadsChange(loads.filter(({ requisition }) => requisition.id !== id))

  const confirm = (load: DispatchLoad) =>
    onLoadsChange(
      loadOf(load.requisition.id)
        ? loads.map((current) => (current.requisition.id === load.requisition.id ? load : current))
        : [...loads, load],
    )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
        <InputGroup className="lg:max-w-xs">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder="Search farmer, account or variety"
            aria-label="Search requisitions"
            value={search}
            onChange={(event) => filterWith(() => setSearch(event.target.value))}
          />
        </InputGroup>
        <div className="flex flex-wrap items-center gap-2">
          <OptionSelect
            label="Filter by variety"
            className="w-40"
            options={[
              { value: ALL, label: 'All varieties' },
              ...optionsOf(requisitions.map(({ variety }) => variety)),
            ]}
            value={varietyId}
            onChange={(value) => filterWith(() => setVarietyId(value))}
          />
          <SegmentedControl
            label="Filter by unit"
            options={UNIT_FILTERS}
            value={unit}
            onChange={(value) => filterWith(() => setUnit(value))}
          />
          <OptionSelect
            label="Sort by"
            className="w-40"
            options={SORTS}
            value={sort}
            onChange={(value) => {
              const next = SORTS.find((option) => option.value === value)
              if (next) filterWith(() => setSort(next.value))
            }}
          />
          <Button
            variant={isDueToday ? 'secondary' : 'outline'}
            aria-pressed={isDueToday}
            onClick={() => filterWith(() => setIsDueToday(!isDueToday))}
          >
            <CalendarDays data-icon="inline-start" />
            Due today ({formatNumber(dueToday)})
          </Button>
          {isFiltered && (
            <Button variant="ghost" onClick={clearFilters}>
              <X data-icon="inline-start" />
              Clear filters
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-12 text-center text-sm text-muted-foreground">
            <Inbox className="size-6" aria-hidden />
            {requisitions.length > 0
              ? 'No requisitions match your filters.'
              : `No approved requisitions are waiting for seed in season ${season}.`}
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableHead className="px-4">Farmer</TableHead>
                    <TableHead className="px-4">Variety</TableHead>
                    <TableHead className="px-4">Delivery date</TableHead>
                    <TableHead className="px-4 text-right">Remaining</TableHead>
                    <TableHead className="px-4 text-right">On this truck</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {page.map((row) => {
                    const load = loadOf(row.id)
                    return (
                      <TableRow
                        key={row.id}
                        className={cn('cursor-pointer', load && 'bg-primary/5')}
                        onClick={() => setTarget(row)}
                      >
                        <TableCell className="px-4">
                          <FarmerCell requisition={row} load={load} />
                        </TableCell>
                        <TableCell className="px-4">
                          {row.variety.name}
                          {row.seedSize && (
                            <span className="text-muted-foreground"> {row.seedSize.name}</span>
                          )}
                        </TableCell>
                        <TableCell className="px-4 font-secondary tabular-nums">
                          {formatDate(row.requestedDeliveryDate)}
                          {row.requestedDeliveryDate === today && (
                            <Badge variant="outline" className="ml-2 font-sans">
                              Today
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="px-4 text-right font-secondary tabular-nums">
                          {remainingLabel(row)}
                        </TableCell>
                        <TableCell className="px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {load && <Badge>{formatNumber(bagsOf(load.lines))} bags</Badge>}
                            <Button
                              variant="outline"
                              size="sm"
                              aria-label={`${load ? 'Edit' : 'Add'} quantities for ${row.farmer.name}, ${row.variety.name}`}
                              onClick={(event) => {
                                event.stopPropagation()
                                setTarget(row)
                              }}
                            >
                              {load ? 'Edit' : 'Add quantities'}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

            <ul className="divide-y md:hidden">
              {page.map((row) => {
                const load = loadOf(row.id)
                return (
                  <li key={row.id}>
                    <button
                      type="button"
                      className={cn(
                        'flex w-full flex-col gap-2 p-3 text-left outline-none focus-visible:bg-muted/50',
                        load && 'bg-primary/5',
                      )}
                      onClick={() => setTarget(row)}
                    >
                      <span className="flex items-start justify-between gap-3">
                        <FarmerCell requisition={row} load={load} />
                        {load ? (
                          <Badge>{formatNumber(bagsOf(load.lines))} bags</Badge>
                        ) : (
                          <span className="shrink-0 text-xs font-medium text-primary">
                            Add quantities
                          </span>
                        )}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {row.variety.name} · {formatDate(row.requestedDeliveryDate)} ·{' '}
                        {remainingLabel(row)} remaining
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}
        {rows.length > 10 && (
          <DataTablePagination
            pageIndex={pageIndex}
            pageSize={pageSize}
            pageCount={pageCount}
            rowCount={rows.length}
            canPrevious={pageIndex > 0}
            canNext={pageIndex < pageCount - 1}
            onPrevious={() => setPagination({ pageIndex: pageIndex - 1, pageSize })}
            onNext={() => setPagination({ pageIndex: pageIndex + 1, pageSize })}
            onPageSizeChange={(size) => setPagination({ pageIndex: 0, pageSize: size })}
          />
        )}
      </div>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-col gap-3 border-t bg-background px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:-mx-6 md:px-6">
        {loads.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing on this truck yet.</p>
        ) : (
          <div className="flex min-w-0 flex-col gap-2">
            <p className="text-sm font-medium" aria-live="polite">
              {formatNumber(loads.length)}{' '}
              {loads.length === 1 ? 'requisition' : 'requisitions'} · {formatNumber(totalBags)} bags
            </p>
            <ul className="flex max-h-20 flex-wrap gap-1.5 overflow-y-auto">
              {loads.map(({ requisition, lines }) => (
                <li
                  key={requisition.id}
                  className="flex items-center rounded-full bg-muted text-xs font-medium"
                >
                  <button
                    type="button"
                    className="rounded-full py-1 pl-2.5 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    onClick={() => setTarget(requisition)}
                  >
                    {requisition.farmer.name} · {formatNumber(bagsOf(lines))}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${requisition.farmer.name}, ${requisition.variety.name}`}
                    className="rounded-full p-1.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                    onClick={() => remove(requisition.id)}
                  >
                    <X className="size-3" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Button className="shrink-0" disabled={loads.length === 0} onClick={onNext}>
          Next
        </Button>
      </div>

      <QuantitySheet
        requisition={target}
        lines={(target && loadOf(target.id)?.lines) ?? []}
        masters={masters}
        defaultFacilityId={loads.at(-1)?.lines.at(-1)?.facility.id ?? ''}
        onConfirm={(lines) => {
          if (target) confirm({ requisition: target, lines })
          setTarget(null)
        }}
        onRemove={() => {
          if (target) remove(target.id)
          setTarget(null)
        }}
        onClose={() => setTarget(null)}
      />
    </div>
  )
}

function FarmerCell({
  requisition,
  load,
}: {
  requisition: DispatchableRequisition
  load: DispatchLoad | undefined
}) {
  return (
    <span className="flex min-w-0 items-start gap-3">
      <span
        className={cn(
          'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border',
          load ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/40',
        )}
        aria-hidden
      >
        {load && <Check className="size-3" />}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="font-medium">{requisition.farmer.name}</span>
        <span className="text-xs text-muted-foreground">
          Account {requisition.farmer.accountNumber}
        </span>
        {load && (
          <span className="text-xs whitespace-normal text-muted-foreground">
            {loadSummary(load)}
          </span>
        )}
      </span>
    </span>
  )
}
