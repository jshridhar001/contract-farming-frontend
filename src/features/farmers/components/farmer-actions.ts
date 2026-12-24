import type { FarmerStatus } from '../api/types'

export type FarmerRef = { id: string; name: string; status: FarmerStatus }

/** Page-level dialogs that every farmer list and the details sheet can open. */
export type FarmerActions = {
  onView: (farmerId: string) => void
  onEdit: (farmerId: string) => void
  onHistory: (farmer: Pick<FarmerRef, 'id' | 'name'>) => void
  onChangeStatus: (farmer: FarmerRef) => void
  onDelete: (farmer: FarmerRef) => void
}
