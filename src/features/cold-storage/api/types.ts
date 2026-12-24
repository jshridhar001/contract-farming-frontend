import type { NamedRecord } from '@/features/seed-contracts/api/types'

export type { NamedRecord }

/** What a stock line is made of; a season holds each combination once. */
export type StockKey = {
  facility: NamedRecord
  variety: NamedRecord
  seedSize: NamedRecord
  generation: NamedRecord
}

export type FacilityStock = StockKey & {
  id: string
  /** Bags loaded into cold storage. */
  initialBags: number
  /** Running total of active nikasi gate passes. */
  removedBags: number
  /** Initial − removed; computed by the database. */
  currentBags: number
  createdBy: NamedRecord
  createdAt: string
  updatedAt: string
}

export const NIKASI_STATUSES = ['ACTIVE', 'CANCELLED'] as const
export type NikasiStatus = (typeof NIKASI_STATUSES)[number]

/** Facility, variety, seed size and generation come from the stock line. */
export type NikasiGatePass = StockKey & {
  id: string
  facilityStockId: string
  /** `YYYY-MM-DD` */
  gatePassDate: string
  bags: number
  status: NikasiStatus
  createdBy: NamedRecord
  createdAt: string
  updatedAt: string
}

export type CreateFacilityStockBody = {
  farmingSeasonId: string
  facilityId: string
  varietyId: string
  seedSizeId: string
  generationId: string
  initialBags: number
}

export type CreateNikasiBody = {
  facilityStockId: string
  gatePassDate: string
  bags: number
}

/** Only the fields that change. */
export type UpdateFacilityStockBody = Partial<Omit<CreateFacilityStockBody, 'farmingSeasonId'>>

/** Only the fields that change. The stock line is fixed. */
export type UpdateNikasiBody = Partial<Omit<CreateNikasiBody, 'facilityStockId'>>
