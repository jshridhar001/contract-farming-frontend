import type { ContractFarmer, ContractUnit, NamedRecord } from '@/features/seed-contracts/api/types'

export type SeedDispatchStatus = 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED'

/** One batch of bags on a truck. Farmer and variety come from the requisition's contract. */
export type SeedDispatchLine = {
  id: string
  /** The acre or bag requisition it fulfils, depending on `unit`. */
  requisitionId: string
  unit: ContractUnit
  farmer: ContractFarmer
  variety: NamedRecord
  seedSize: NamedRecord
  generation: NamedRecord
  facility: NamedRecord
  /** Always bags, even when the requisition is in acres. */
  bags: number
  /** The season's rate for the variety and seed size. */
  bagsPerAcre: number | null
}

export type CreateSeedDispatchBody = Pick<
  SeedDispatch,
  | 'dispatchDate'
  | 'toLocation'
  | 'truckNumber'
  | 'driverMobileNumber'
  | 'gatePassNumber'
  | 'weightSlipNumber'
  | 'grossWeightKg'
  | 'tareWeightKg'
  | 'remarks'
> & {
  farmingSeasonId: string
  lines: Array<{
    unit: ContractUnit
    requisitionId: string
    facilityId: string
    seedSizeId: string
    generationId: string
    bags: number
  }>
}

/** One truck carrying seed to farmers. */
export type SeedDispatch = {
  id: string
  /** `YYYY-MM-DD` */
  dispatchDate: string
  toLocation: string
  truckNumber: string
  driverMobileNumber: string | null
  gatePassNumber: string | null
  weightSlipNumber: string | null
  grossWeightKg: number | null
  tareWeightKg: number | null
  /** Gross − tare; computed by the database. */
  netWeightKg: number | null
  status: SeedDispatchStatus
  remarks: string | null
  lines: SeedDispatchLine[]
  createdBy: NamedRecord
  createdAt: string
  updatedAt: string
}
