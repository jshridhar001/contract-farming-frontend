import { matchesRecord, type SummaryFilters } from '@/features/seed-contracts/lib/filters'
import type { SeedRequisition } from '@/features/seed-requisitions/api/types'
import type { SummaryRow, UnitKey, UnitTotals } from '@/features/seed-requisitions/lib/summary'
import type { SeedDispatch, SeedDispatchLine } from '../api/types'
import type { DispatchDimension } from '../schemas'
import { acresOfLines, bagsFor, dispatchableRequisitions, type SizeOption } from './dispatchable'
import { bagsOf, toLineRows, type DispatchLineRow } from './summary'

export const DISPATCH_MEASURES = [
  { key: 'approved', label: 'Approved' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'inTransit', label: 'In transit' },
  { key: 'remaining', label: 'Awaiting' },
] as const
export type DispatchMeasure = (typeof DISPATCH_MEASURES)[number]['key']

export type DispatchQuantity = Record<DispatchMeasure, number>
export type DispatchTotals = UnitTotals<DispatchMeasure>

/** An approved requisition with how far it has come, in its own unit. */
export type RequisitionProgress = {
  requisition: SeedRequisition
  quantity: DispatchQuantity
  /** What was sent for it within the chosen dates, leaving out cancelled trucks. */
  lines: DispatchLineRow[]
  /** Bags still needed to cover awaiting acres. `null` on bag requisitions. */
  bagsToLoad: number | null
}

const round2 = (value: number) => Math.round(value * 100) / 100

/**
 * Station, variety and size narrow the requisitions. The dates are dispatch dates and change
 * only what was sent; approved and remaining always describe the requisition as it is today.
 */
export function requisitionProgress(
  requisitions: ReadonlyArray<SeedRequisition>,
  dispatches: ReadonlyArray<SeedDispatch>,
  sizes: ReadonlyArray<SizeOption>,
  filters: SummaryFilters,
): RequisitionProgress[] {
  const remaining = new Map(
    dispatchableRequisitions(requisitions, dispatches, sizes).map((row) => [row.id, row.remaining]),
  )

  const { from, to } = filters
  const sent = new Map<string, DispatchLineRow[]>()
  for (const line of toLineRows(dispatches)) {
    const { dispatchDate } = line.dispatch
    if (line.status === 'CANCELLED') continue
    if ((from && dispatchDate < from) || (to && dispatchDate > to)) continue
    const lines = sent.get(line.requisitionId)
    if (lines) lines.push(line)
    else sent.set(line.requisitionId, [line])
  }

  return requisitions
    .filter((row) => row.status === 'APPROVED' && matchesRecord(row, filters))
    .map((requisition) => {
      const lines = sent.get(requisition.id) ?? []
      const amount = (part: SeedDispatchLine[]) =>
        requisition.unit === 'ACRES' ? acresOfLines(part) : bagsOf(part)
      const left = remaining.get(requisition.id) ?? 0
      const rate =
        requisition.seedSize &&
        sizes.find(
          (size) => size.varietyId === requisition.variety.id && size.id === requisition.seedSize?.id,
        )?.bagsPerAcre
      return {
        requisition,
        lines,
        bagsToLoad: requisition.unit === 'ACRES' && rate ? bagsFor(left, rate) : null,
        quantity: {
          approved: requisition.requested,
          delivered: amount(lines.filter(({ status }) => status === 'DELIVERED')),
          inTransit: amount(lines.filter(({ status }) => status === 'IN_TRANSIT')),
          remaining: left,
        },
      }
    })
}

/** Acres and bags are totalled separately, by the unit of the requisition. */
export function totalsOf(rows: ReadonlyArray<RequisitionProgress>): DispatchTotals {
  const quantityIn = (unit: SeedRequisition['unit']): DispatchQuantity | null => {
    const inUnit = rows.filter(({ requisition }) => requisition.unit === unit)
    if (inUnit.length === 0) return null
    const sum = (measure: DispatchMeasure) =>
      round2(inUnit.reduce((total, { quantity }) => total + quantity[measure], 0))
    return {
      approved: sum('approved'),
      delivered: sum('delivered'),
      inTransit: sum('inTransit'),
      remaining: sum('remaining'),
    }
  }
  return { acres: quantityIn('ACRES'), bags: quantityIn('BAGS') }
}

const sentOf = (quantity: DispatchQuantity | null) =>
  quantity ? round2(quantity.delivered + quantity.inTransit) : 0

const sizeKey = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/\s*mm$/, '')

/**
 * One acre total for every bag that was sent, including bag requisitions.
 * Grouping and rounding match the plantation overview.
 */
export function sentAcresTogetherOf(rows: ReadonlyArray<RequisitionProgress>) {
  const acresByLine = new Map<string, number>()
  for (const row of rows) {
    for (const line of row.lines) {
      if (!line.bagsPerAcre) continue
      const key = `${line.farmer.accountNumber}|${line.variety.name.trim().toLowerCase()}|${sizeKey(line.seedSize.name)}`
      acresByLine.set(key, round2((acresByLine.get(key) ?? 0) + line.bags / line.bagsPerAcre))
    }
  }
  return round2([...acresByLine.values()].reduce((sum, acres) => sum + acres, 0))
}

/** The figures above the table. `today` is `YYYY-MM-DD`. */
export function headlineOf(rows: ReadonlyArray<RequisitionProgress>, today: string) {
  const totals = totalsOf(rows)
  const lines = rows.flatMap((row) => row.lines)
  const moving = lines.filter(({ status }) => status === 'IN_TRANSIT')
  const waiting = rows.filter(({ quantity }) => quantity.remaining > 0)
  const count = (ids: string[]) => new Set(ids).size
  const sentAcres = sentOf(totals.acres)
  const sentBags = sentOf(totals.bags)
  const sentAcresTogether = sentAcresTogetherOf(rows)
  return {
    approvedAcres: totals.acres?.approved ?? 0,
    approvedBags: totals.bags?.approved ?? 0,
    sentAcres,
    sentBags,
    sentBagsAsAcres: round2(sentAcresTogether - sentAcres),
    sentAcresTogether,
    awaitingAcres: totals.acres?.remaining ?? 0,
    awaitingBags: totals.bags?.remaining ?? 0,
    bags: bagsOf(lines),
    trucks: count(lines.map(({ dispatch }) => dispatch.id)),
    trucksInTransit: count(moving.map(({ dispatch }) => dispatch.id)),
    farmersSupplied: count(lines.map(({ farmer }) => farmer.id)),
    farmers: count(rows.map(({ requisition }) => requisition.farmer.id)),
    waiting: waiting.length,
    overdue: waiting.filter(({ requisition }) => requisition.requestedDeliveryDate < today).length,
  }
}

export type ProgressGroup = SummaryRow<DispatchMeasure> & { rows: RequisitionProgress[] }

function groupKeyOf({ farmer, variety }: SeedRequisition, dimension: DispatchDimension) {
  if (dimension === 'variety') return { id: variety.id, label: variety.name }
  if (dimension === 'station') return { id: farmer.station.id, label: farmer.station.name }
  if (dimension === 'family') return { id: farmer.family.id, label: farmer.family.name }
  return {
    id: farmer.id,
    label: farmer.name,
    hint: `${farmer.accountNumber} · ${farmer.station.name}`,
  }
}

/** Groups by record id, so two farmers who share a name stay separate. */
export function groupProgress(
  rows: ReadonlyArray<RequisitionProgress>,
  dimension: DispatchDimension,
): ProgressGroup[] {
  const groups = new Map<string, Omit<ProgressGroup, 'totals'>>()
  for (const row of rows) {
    const key = groupKeyOf(row.requisition, dimension)
    const group = groups.get(key.id)
    if (group) group.rows.push(row)
    else groups.set(key.id, { ...key, rows: [row] })
  }
  return [...groups.values()].map((group) => ({ ...group, totals: totalsOf(group.rows) }))
}

export const REMAINING_FILTERS = [
  { value: 'all', label: 'All rows' },
  { value: 'any', label: 'Something awaiting' },
  { value: 'acres', label: 'Acres awaiting' },
  { value: 'bags', label: 'Bags awaiting' },
] as const satisfies ReadonlyArray<{ value: 'all' | 'any' | UnitKey; label: string }>
export type RemainingFilter = (typeof REMAINING_FILTERS)[number]['value']
