import type { ContractFarmer, NamedRecord } from '@/features/seed-contracts/api/types'
import type { StockTransfer, StockTransferLine } from './types'
import { productionTransfers } from './production-transfers'

export type CreateStockTransferInput = {
  farmingSeasonId: string
  transferDate: string
  fromFarmer: ContractFarmer
  toFarmer: ContractFarmer
  toLocation: string
  truckNumber: string
  driverMobileNumber: string | null
  gatePassNumber: string | null
  weightSlipNumber: string | null
  grossWeightKg: number | null
  tareWeightKg: number | null
  remarks: string | null
  lines: Array<Omit<StockTransferLine, 'id'>>
}

const created = new Map<string, StockTransfer[]>()
const cancelledAt = new Map<string, string>()

const withCancel = (transfer: StockTransfer): StockTransfer => {
  const at = cancelledAt.get(transfer.id)
  if (!at || transfer.status === 'CANCELLED' || transfer.status === 'NULL') return transfer
  return { ...transfer, status: 'CANCELLED', updatedAt: at }
}

/** Snapshot rows plus transfers added in this session, newest first. */
export function listTransfers(
  farmingSeasonId: string,
  startDate: string,
  endDate: string,
): StockTransfer[] {
  const session = (created.get(farmingSeasonId) ?? []).filter(
    (transfer) => transfer.transferDate >= startDate && transfer.transferDate <= endDate,
  )
  const rows = [...session, ...productionTransfers(startDate, endDate)]
  return rows
    .map(withCancel)
    .sort(
      (left, right) =>
        right.transferDate.localeCompare(left.transferDate) ||
        right.createdAt.localeCompare(left.createdAt),
    )
}

/** Kept in memory until the API exists. Refresh clears it. */
export function addTransfer(input: CreateStockTransferInput): StockTransfer {
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const { grossWeightKg, tareWeightKg } = input
  const transfer: StockTransfer = {
    id,
    transferDate: input.transferDate,
    fromFarmer: input.fromFarmer,
    toFarmer: input.toFarmer,
    toLocation: input.toLocation,
    truckNumber: input.truckNumber,
    driverMobileNumber: input.driverMobileNumber,
    gatePassNumber: input.gatePassNumber,
    weightSlipNumber: input.weightSlipNumber,
    grossWeightKg,
    tareWeightKg,
    netWeightKg:
      grossWeightKg !== null && tareWeightKg !== null ? grossWeightKg - tareWeightKg : null,
    status: 'ACTIVE',
    remarks: input.remarks,
    createdBy: { id: 'You', name: 'You' } satisfies NamedRecord,
    createdAt: now,
    updatedAt: now,
    lines: input.lines.map((line, index) => ({ ...line, id: `${id}-line-${index + 1}` })),
  }
  created.set(input.farmingSeasonId, [transfer, ...(created.get(input.farmingSeasonId) ?? [])])
  return transfer
}

/** Marks a snapshot or session transfer cancelled for this browser session. */
export function cancelTransfer(id: string) {
  cancelledAt.set(id, new Date().toISOString())
}
