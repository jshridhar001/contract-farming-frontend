import { formatDate, formatNumber } from '@/lib/format'
import type { HistoryAction, HistoryEntityType, HistoryModule } from '../api/types'

export const MODULE_LABELS: Record<HistoryModule, string> = {
  farmers: 'Farmers',
  'farmer-fields': 'Fields',
  'field-plantations': 'Plantations',
  'field-irrigations': 'Irrigations',
  'seed-contracts': 'Seed contracts',
  'seed-requisitions': 'Seed requisitions',
  'cold-storage': 'Cold storage',
  'seed-dispatches': 'Seed dispatches',
  'stock-transfers': 'Stock transfers',
  masters: 'Masters',
  'access-control': 'Access control',
}

export const ENTITY_LABELS: Record<HistoryEntityType, string> = {
  farmer: 'Farmer',
  farmer_field: 'Field',
  field_plantation: 'Plantation',
  field_irrigation: 'Irrigation',
  seed_acre_contract: 'Seed contract',
  seed_bag_contract: 'Seed contract',
  seed_acre_requisition: 'Seed requisition',
  seed_bag_requisition: 'Seed requisition',
  facility_stock: 'Stock line',
  nikasi_gate_pass: 'Gate pass',
  seed_dispatch: 'Seed dispatch',
  stock_transfer: 'Stock transfer',
  state: 'State',
  district: 'District',
  station: 'Station',
  police_station: 'Police station',
  pincode: 'Pincode',
  post_office: 'Post office',
  village: 'Village',
  variety: 'Variety',
  seed_size: 'Seed size',
  generation: 'Generation',
  tuber_size: 'Tuber size',
  facility: 'Facility',
  location: 'Location',
  grader: 'Grader',
  bag_type: 'Bag type',
  variety_seed_size: 'Variety seed size',
  finance_particular: 'Finance particular',
  task_schedule_setting: 'Task schedule',
  farming_season: 'Season',
  user: 'User',
  session: 'Session',
}

export const ACTION_LABELS: Record<HistoryAction, string> = {
  CREATE: 'Added',
  UPDATE: 'Edited',
  DEACTIVATE: 'Deactivated',
  REACTIVATE: 'Reactivated',
  DELETE: 'Deleted',
  BAN: 'Banned',
  UNBAN: 'Unbanned',
  IMPERSONATE: 'Impersonated',
  LOGOUT: 'Signed out',
}

const FIELD_LABELS: Partial<Record<string, string>> = {
  name: 'Name',
  email: 'Email',
  role: 'Role',
  emailVerified: 'Email verified',
  banned: 'Banned',
  banReason: 'Ban reason',
  banExpires: 'Ban expires',
  accountNumber: 'Account number',
  mobileNumber: 'Mobile number',
  aadharNumber: 'Aadhaar',
  panNumber: 'PAN',
  bankName: 'Bank',
  bankAccountNumber: 'Bank account number',
  ifscCode: 'IFSC',
  accountType: 'Account type',
  contractedAcres: 'Contracted acres',
  contractedBags: 'Contracted bags',
  requestedAcres: 'Requested acres',
  requestedBags: 'Requested bags',
  requestedDeliveryDate: 'Delivery date',
}

const sentenceCase = (text: string) => text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()

/** Falls back to spelling out the field: `gatePassDate` reads "Gate pass date". */
export const fieldLabel = (field: string) =>
  FIELD_LABELS[field] ?? sentenceCase(field.replace(/([A-Z])/g, ' $1'))

/** Fields that hold codes such as `FAMILY_PRIMARY`. */
const CODE_FIELDS = new Set(['status', 'accountType', 'role'])

export function formatChangeValue(field: string, value: unknown) {
  if (value === null || value === undefined || value === '') return 'Blank'
  if (typeof value === 'number') return formatNumber(value)
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value !== 'string') return JSON.stringify(value)
  if (CODE_FIELDS.has(field)) return sentenceCase(value.replaceAll('_', ' '))
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDate(value) : value
}
