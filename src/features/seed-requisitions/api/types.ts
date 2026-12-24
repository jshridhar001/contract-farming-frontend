import type { ContractFarmer, ContractUnit, NamedRecord } from '@/features/seed-contracts/api/types'

export type SeedRequisitionStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

/** Farmer, variety and seed size come from the contract the requisition draws against. */
export type SeedRequisition = {
  id: string
  /** The acre or bag contract it draws against, depending on `unit`. */
  contractId: string
  unit: ContractUnit
  farmer: ContractFarmer
  variety: NamedRecord
  seedSize: NamedRecord | null
  /** Acres or bags, depending on `unit`. */
  requested: number
  /** `YYYY-MM-DD` */
  requisitionDate: string
  /** `YYYY-MM-DD`, never before `requisitionDate`. */
  requestedDeliveryDate: string
  status: SeedRequisitionStatus
  remarks: string | null
  createdBy: NamedRecord
  createdAt: string
  updatedAt: string
}

export type CreateSeedRequisitionBody = {
  unit: ContractUnit
  contractId: string
  /** Acres or bags, depending on `unit`. */
  quantity: number
  requisitionDate: string
  requestedDeliveryDate: string
  remarks: string | null
}

/** Only the fields that change. The contract is fixed. */
export type UpdateSeedRequisitionBody = Partial<
  Omit<CreateSeedRequisitionBody, 'unit' | 'contractId'>
>
