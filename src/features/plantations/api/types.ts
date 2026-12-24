import type { FieldFarmer, FieldOfficer } from '@/features/fields/api/types'

type Ref = { id: string; name: string }

export type ContractUnit = 'ACRES' | 'BAGS'

/** Sample seed contract a plantation can be sown under. Live contracts are not used while fields are sample rows. */
export type PlantationContract = {
  id: string
  unit: ContractUnit
  farmerId: string
  variety: Ref
  seedSize: Ref | null
  quantity: number
  contractDate: string
}

/** The parcel a plantation was sown on, with the farmer and officer the list needs. */
export type PlantationField = {
  id: string
  name: string
  acres: number
  farmer: FieldFarmer
  assignedOfficer: FieldOfficer
}

export type PlantationContractRef = {
  id: string
  unit: ContractUnit
}

/** One sowing of a variety on a field in a season. */
export type FieldPlantation = {
  id: string
  farmingSeasonId: string
  field: PlantationField
  variety: Ref
  seedSize: Ref
  contract: PlantationContractRef | null
  bags: number
  acresPlanted: number
  /** `YYYY-MM-DD` */
  startDate: string
  /** `YYYY-MM-DD`, or `null` while the crop is still in the ground. */
  endDate: string | null
  remarks: string | null
  mediaUrls: string[]
  createdBy: Ref
  createdAt: string
  updatedAt: string
}

export type CreateFieldPlantationBody = {
  farmingSeasonId: string
  fieldId: string
  varietyId: string
  seedSizeId: string
  bags: number
  acresPlanted: number
  startDate: string
  endDate: string | null
  remarks: string | null
  mediaUrls: string[]
}

/** The field stays fixed; only the sowing details can change. */
export type UpdateFieldPlantationBody = {
  varietyId?: string
  seedSizeId?: string
  bags?: number
  acresPlanted?: number
  startDate?: string
  endDate?: string | null
  remarks?: string | null
  mediaUrls?: string[]
}
