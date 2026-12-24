import type { ContractFarmer, NamedRecord } from '@/features/seed-contracts/api/types'

export type StockTransferLine = {
  id: string
  variety: NamedRecord
  seedSize: NamedRecord
  generation: NamedRecord
  bags: number
}

export type StockTransfer = {
  id: string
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
  netWeightKg: number | null
  status: 'ACTIVE' | 'CANCELLED'
  /** Set when the transfer is cancelled. A recorded transfer moves stock immediately. */
  cancelledAt: string | null
  remarks: string | null
  createdBy: NamedRecord
  createdAt: string
  updatedAt: string
  lines: StockTransferLine[]
}

export type CreateStockTransferBody = {
  farmingSeasonId: string
  transferDate: string
  fromFarmerId: string
  toFarmerId: string
  toLocation: string
  truckNumber: string
  driverMobileNumber: string | null
  gatePassNumber: string | null
  weightSlipNumber: string | null
  grossWeightKg: number | null
  tareWeightKg: number | null
  remarks: string | null
  lines: Array<{
    varietyId: string
    seedSizeId: string
    generationId: string
    bags: number
  }>
}

export const transferBags = (transfer: StockTransfer) =>
  transfer.lines.reduce((total, line) => total + line.bags, 0)

export const isCancelledTransfer = (transfer: Pick<StockTransfer, 'cancelledAt'>) =>
  transfer.cancelledAt !== null
