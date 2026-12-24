import { formatDate, formatNumber } from '@/lib/format'
import type { HistoryAction, HistoryEntityType, HistoryModule } from '../api/types'

export const MODULE_LABELS: Record<HistoryModule, string> = {
  farmers: 'Farmers',
  'seed-contracts': 'Seed contracts',
  'seed-requisitions': 'Seed requisitions',
  'cold-storage': 'Cold storage',
}

export const ENTITY_LABELS: Record<HistoryEntityType, string> = {
  farmer: 'Farmer',
  seed_acre_contract: 'Seed contract',
  seed_bag_contract: 'Seed contract',
  seed_acre_requisition: 'Seed requisition',
  seed_bag_requisition: 'Seed requisition',
  facility_stock: 'Stock line',
  nikasi_gate_pass: 'Gate pass',
}

export const ACTION_LABELS: Record<HistoryAction, string> = {
  CREATE: 'Added',
  UPDATE: 'Edited',
  DEACTIVATE: 'Deactivated',
  REACTIVATE: 'Reactivated',
  DELETE: 'Deleted',
}

const FIELD_LABELS: Partial<Record<string, string>> = {
  name: 'Name',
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
const CODE_FIELDS = new Set(['status', 'accountType'])

export function formatChangeValue(field: string, value: unknown) {
  if (value === null || value === undefined || value === '') return 'Blank'
  if (typeof value === 'number') return formatNumber(value)
  if (typeof value !== 'string') return JSON.stringify(value)
  if (CODE_FIELDS.has(field)) return sentenceCase(value.replaceAll('_', ' '))
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDate(value) : value
}
