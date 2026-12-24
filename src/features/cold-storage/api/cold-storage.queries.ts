import { queryOptions } from '@tanstack/react-query'
import { getData } from '@/lib/api-client'
import type { FacilityStock, NikasiGatePass } from './types'

export const COLD_STORAGE_BASE = '/api/v1/cold-storage'

export const coldStorageKeys = {
  all: ['cold-storage'] as const,
  stock: (farmingSeasonId: string) => [...coldStorageKeys.all, 'stock', farmingSeasonId] as const,
  nikasi: (farmingSeasonId: string) => [...coldStorageKeys.all, 'nikasi', farmingSeasonId] as const,
}

/** Every stock line of a season. */
export const facilityStockQueryOptions = (farmingSeasonId: string) =>
  queryOptions({
    queryKey: coldStorageKeys.stock(farmingSeasonId),
    queryFn: () =>
      getData<FacilityStock[]>(`${COLD_STORAGE_BASE}/stock`, { params: { farmingSeasonId } }),
  })

/** Every nikasi gate pass of a season, newest first. */
export const nikasiQueryOptions = (farmingSeasonId: string) =>
  queryOptions({
    queryKey: coldStorageKeys.nikasi(farmingSeasonId),
    queryFn: () =>
      getData<NikasiGatePass[]>(`${COLD_STORAGE_BASE}/nikasi`, { params: { farmingSeasonId } }),
  })
