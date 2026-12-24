import type { ContractFarmer } from '@/features/seed-contracts/api/types'
import type { SeedDispatch, SeedDispatchLine, SeedDispatchStatus } from '../api/types'

export const DISPATCH_STATUS_LABELS: Record<SeedDispatchStatus, string> = {
  IN_TRANSIT: 'In transit',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
}

/** A line together with the truck it travelled on. */
export type DispatchLineRow = SeedDispatchLine & {
  status: SeedDispatchStatus
  dispatch: SeedDispatch
}

export const toLineRows = (dispatches: ReadonlyArray<SeedDispatch>): DispatchLineRow[] =>
  dispatches.flatMap((dispatch) =>
    dispatch.lines.map((line) => ({ ...line, status: dispatch.status, dispatch })),
  )

export const bagsOf = (lines: ReadonlyArray<SeedDispatchLine>) =>
  lines.reduce((sum, { bags }) => sum + bags, 0)

export const farmerCount = (lines: ReadonlyArray<SeedDispatchLine>) =>
  new Set(lines.map(({ farmer }) => farmer.id)).size

/** Acres the bags cover; `null` for bag requisitions, which are not measured in acres. */
export const acresCovered = ({ unit, bags, bagsPerAcre }: SeedDispatchLine) =>
  unit === 'ACRES' && bagsPerAcre ? bags / bagsPerAcre : null

/** Cancelled trucks delivered nothing, so they never count. `null` when no row has a value. */
export function countedSum<TRow extends { status: SeedDispatchStatus }>(
  rows: ReadonlyArray<TRow>,
  read: (row: TRow) => number | null,
) {
  if (rows.every((row) => read(row) === null)) return null
  return rows.reduce((sum, row) => (row.status === 'CANCELLED' ? sum : sum + (read(row) ?? 0)), 0)
}

export type FarmerLoad = { farmer: ContractFarmer; lines: SeedDispatchLine[] }

/** One group per farmer on the truck, by name. */
export function groupByFarmer(lines: ReadonlyArray<SeedDispatchLine>): FarmerLoad[] {
  const byId = new Map<string, FarmerLoad>()
  for (const line of lines) {
    const load = byId.get(line.farmer.id)
    if (load) load.lines.push(line)
    else byId.set(line.farmer.id, { farmer: line.farmer, lines: [line] })
  }
  return [...byId.values()].sort((a, b) => a.farmer.name.localeCompare(b.farmer.name))
}
