export type NamedRecord = { id: string; name: string }

export type ContractUnit = 'ACRES' | 'BAGS'

export type ContractFarmer = NamedRecord & {
  accountNumber: string
  family: NamedRecord
  station: NamedRecord
}

export type SeedContract = {
  id: string
  unit: ContractUnit
  farmer: ContractFarmer
  variety: NamedRecord
  seedSize: NamedRecord | null
  /** Acres or bags, depending on `unit`. */
  contracted: number
  /** Running total of pending and approved requisitions. */
  requested: number
  /** Contracted − requested; computed by the database. */
  remaining: number
  /** `YYYY-MM-DD` */
  contractDate: string
  contractUrl: string | null
  /** The season's rate for the variety and seed size; `null` when the contract has no size. */
  bagsPerAcre: number | null
  createdBy: NamedRecord
  createdAt: string
  updatedAt: string
}

export type CreateSeedContractBody = {
  farmingSeasonId: string
  farmerId: string
  varietyId: string
  seedSizeId: string | null
  contractDate: string
  unit: ContractUnit
  /** Acres or bags, depending on `unit`. */
  quantity: number
}

/** Only the fields that change. The farmer and the unit are fixed. */
export type UpdateSeedContractBody = Partial<
  Pick<CreateSeedContractBody, 'varietyId' | 'seedSizeId' | 'contractDate' | 'quantity'>
>
