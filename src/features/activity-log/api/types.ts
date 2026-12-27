export const HISTORY_MODULES = [
  'farmers',
  'farmer-fields',
  'field-plantations',
  'field-irrigations',
  'seed-contracts',
  'seed-requisitions',
  'cold-storage',
  'seed-dispatches',
  'stock-transfers',
  'masters',
  'access-control',
] as const
export type HistoryModule = (typeof HISTORY_MODULES)[number]

export const HISTORY_ACTIONS = [
  'CREATE',
  'UPDATE',
  'DEACTIVATE',
  'REACTIVATE',
  'DELETE',
  'BAN',
  'UNBAN',
  'IMPERSONATE',
  'LOGOUT',
] as const
export type HistoryAction = (typeof HISTORY_ACTIONS)[number]

export type HistoryEntityType =
  | 'farmer'
  | 'farmer_field'
  | 'field_plantation'
  | 'field_irrigation'
  | 'seed_acre_contract'
  | 'seed_bag_contract'
  | 'seed_acre_requisition'
  | 'seed_bag_requisition'
  | 'facility_stock'
  | 'nikasi_gate_pass'
  | 'seed_dispatch'
  | 'stock_transfer'
  | 'state'
  | 'district'
  | 'station'
  | 'police_station'
  | 'pincode'
  | 'post_office'
  | 'village'
  | 'variety'
  | 'seed_size'
  | 'generation'
  | 'tuber_size'
  | 'facility'
  | 'location'
  | 'grader'
  | 'bag_type'
  | 'variety_seed_size'
  | 'finance_particular'
  | 'task_schedule_setting'
  | 'farming_season'
  | 'user'
  | 'session'

/** Before and after values by field. */
export type ActivityChanges = Record<string, { from: unknown; to: unknown }>

export type ActivityEntry = {
  id: string
  module: HistoryModule
  action: HistoryAction
  entityType: HistoryEntityType
  /** `null` when the change is not about one record, such as a bulk session revoke. */
  entityId: string | null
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
