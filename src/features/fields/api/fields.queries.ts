import { queryOptions } from '@tanstack/react-query'
import { ROSTER_BASE } from '@/features/farmers/api/farmers.queries'
import type { RosterEntry } from '@/features/farmers/api/types'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { getData } from '@/lib/api-client'
import type { FarmerField, FieldFarmer, FieldOfficer } from './types'

export const FARMER_FIELDS_BASE = '/api/v1/farmer-fields'

export const fieldKeys = {
  all: ['fields'] as const,
  season: (farmingSeasonId: string) => [...fieldKeys.all, 'season', farmingSeasonId] as const,
  detail: (farmingSeasonId: string, fieldId: string) =>
    [...fieldKeys.season(farmingSeasonId), fieldId] as const,
  farmers: (farmingSeasonId: string) => [...fieldKeys.all, 'farmers', farmingSeasonId] as const,
  officers: () => [...fieldKeys.all, 'officers'] as const,
}

const farmerFromRoster = (entry: RosterEntry): FieldFarmer => ({
  id: entry.farmer.id,
  name: entry.farmer.name,
  accountNumber: entry.farmer.accountNumber,
  family: entry.farmer.family,
  station: entry.farmer.station,
  village: entry.farmer.village,
})

export const farmerFieldsQueryOptions = (season: Season) =>
  queryOptions({
    queryKey: fieldKeys.season(season.id),
    queryFn: () =>
      getData<FarmerField[]>(FARMER_FIELDS_BASE, { params: { farmingSeasonId: season.id } }),
  })

export const farmerFieldQueryOptions = (season: Season, fieldId: string) =>
  queryOptions({
    queryKey: fieldKeys.detail(season.id, fieldId),
    queryFn: () =>
      getData<FarmerField>(`${FARMER_FIELDS_BASE}/${fieldId}`, {
        params: { farmingSeasonId: season.id },
      }),
  })

/** Farmers selected on the season roster, for the add-field picker. */
export const fieldFarmersQueryOptions = (season: Season) =>
  queryOptions({
    queryKey: fieldKeys.farmers(season.id),
    queryFn: async () => {
      const roster = await getData<RosterEntry[]>(ROSTER_BASE, {
        params: { farmingSeasonId: season.id },
      })
      return roster.filter((entry) => entry.status === 'SELECTED').map(farmerFromRoster)
    },
  })

export const fieldOfficersQueryOptions = () =>
  queryOptions({
    queryKey: fieldKeys.officers(),
    queryFn: () => getData<FieldOfficer[]>(`${FARMER_FIELDS_BASE}/officers`),
  })
