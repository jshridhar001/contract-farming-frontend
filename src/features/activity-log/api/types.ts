export const HISTORY_MODULES = [
  'farmers',
  'seed-contracts',
  'seed-requisitions',
  'cold-storage',
] as const
export type HistoryModule = (typeof HISTORY_MODULES)[number]

export const HISTORY_ACTIONS = ['CREATE', 'UPDATE', 'DEACTIVATE', 'REACTIVATE', 'DELETE'] as const
export type HistoryAction = (typeof HISTORY_ACTIONS)[number]

export type HistoryEntityType =
  | 'farmer'
  | 'seed_acre_contract'
  | 'seed_bag_contract'
  | 'seed_acre_requisition'
  | 'seed_bag_requisition'
  | 'facility_stock'
  | 'nikasi_gate_pass'

/** Before and after values by field. */
export type ActivityChanges = Record<string, { from: unknown; to: unknown }>

export type ActivityEntry = {
  id: string
  module: HistoryModule
  action: HistoryAction
  entityType: HistoryEntityType
  entityId: string
  summary: string
  changes: ActivityChanges | null
  createdAt: string
  /** `null` when the account no longer exists. */
  actor: { id: string; name: string } | null
}

export type ActivityFilters = {
  module?: HistoryModule
  action?: HistoryAction
  actorId?: string
  /** `YYYY-MM-DD`, both days included. */
  from?: string
  to?: string
  q?: string
}
