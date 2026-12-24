import type { ContractFarmer, NamedRecord } from '@/features/seed-contracts/api/types'

export const STOCK_TRANSFER_STATUSES = [
  'ACTIVE',
  'PENDING',
  'RECEIVED',
  'CANCELLED',
  'NULL',
] as const
export type StockTransferStatus = (typeof STOCK_TRANSFER_STATUSES)[number]

export type StockTransferLine = {
  id: string
  variety: NamedRecord
  seedSize: NamedRecord
  generation: NamedRecord
  bags: number
}

export type StockTransfer = {
  id: string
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
  status: StockTransferStatus
  remarks: string | null
  createdBy: NamedRecord
  createdAt: string
  updatedAt: string
  lines: StockTransferLine[]
}

export const transferBags = (transfer: StockTransfer) =>
  transfer.lines.reduce((total, line) => total + line.bags, 0)
