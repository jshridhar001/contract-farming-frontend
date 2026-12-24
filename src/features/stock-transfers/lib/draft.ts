import type { RosterEntry } from '@/features/farmers/api/types'
import type { MasterOption, VarietySeedSize } from '@/features/masters/api/types'
import type { ContractFarmer } from '@/features/seed-contracts/api/types'

export type DraftLine = {
  key: string
  varietyId: string
  seedSizeId: string
  generationId: string
  bags: string
}

export type TransferMasters = {
  sizes: VarietySeedSize[]
  generations: MasterOption[]
}

export const emptyLine = (): DraftLine => ({
  key: crypto.randomUUID(),
  varietyId: '',
  seedSizeId: '',
  generationId: '',
  bags: '',
})

export const rosterFarmer = (entry: RosterEntry): ContractFarmer => ({
  id: entry.farmer.id,
  name: entry.farmer.name,
  accountNumber: entry.farmer.accountNumber,
  family: entry.farmer.family,
  station: entry.farmer.station,
})
