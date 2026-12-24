import type { PlantationField } from '@/features/plantations/api/types'

type Ref = { id: string; name: string }

/** The sowing a rouging round was recorded on. */
export type RougingPlantation = {
  id: string
  field: PlantationField
  variety: Ref
  seedSize: Ref
}

/** One rouging of a plantation: virus-infected and off-variety plants removed. */
export type FieldRouging = {
  id: string
  farmingSeasonId: string
  plantation: RougingPlantation
  /** `YYYY-MM-DD` */
  startDate: string
  /** `YYYY-MM-DD` */
  endDate: string
  virusInfectedPlantsRemoved: number | null
  offVarietyPlantsRemoved: number | null
  remarks: string | null
  mediaUrls: string[]
  createdBy: Ref
  createdAt: string
  updatedAt: string
}

export type CreateFieldRougingBody = {
  farmingSeasonId: string
  plantationId: string
  startDate: string
  endDate: string
  virusInfectedPlantsRemoved: number | null
  offVarietyPlantsRemoved: number | null
  remarks: string | null
  mediaUrls: string[]
}

/** The plantation stays fixed; dates, counts, remarks and photos can change. */
export type UpdateFieldRougingBody = {
  startDate?: string
  endDate?: string
  virusInfectedPlantsRemoved?: number | null
  offVarietyPlantsRemoved?: number | null
  remarks?: string | null
  mediaUrls?: string[]
}
