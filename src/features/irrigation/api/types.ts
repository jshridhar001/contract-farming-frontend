import type { FieldFarmer, FieldOfficer } from '@/features/fields/api/types'

type Ref = { id: string; name: string }

/** The parcel an irrigation cycle was recorded on. */
export type IrrigationField = {
  id: string
  name: string
  acres: number
  farmer: FieldFarmer
  assignedOfficer: FieldOfficer
}

/** One watering of a field in a season. Cycle numbers start at 1 and stay unique per field. */
export type FieldIrrigation = {
  id: string
  farmingSeasonId: string
  field: IrrigationField
  cycleNumber: number
  /** `YYYY-MM-DD` */
  startDate: string
  /** `YYYY-MM-DD` */
  endDate: string
  remarks: string | null
  mediaUrls: string[]
  createdBy: Ref
  createdAt: string
  updatedAt: string
}

export type CreateFieldIrrigationBody = {
  farmingSeasonId: string
  fieldId: string
  cycleNumber: number
  startDate: string
  endDate: string
  remarks: string | null
  mediaUrls: string[]
}

/** The field stays fixed; cycle, dates, remarks and photos can change. */
export type UpdateFieldIrrigationBody = {
  cycleNumber?: number
  startDate?: string
  endDate?: string
  remarks?: string | null
  mediaUrls?: string[]
}
