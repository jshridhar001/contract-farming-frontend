import { queryOptions } from '@tanstack/react-query'
import { MASTERS_BASE, masterKeys } from '@/features/masters/api/masters.queries'
import { getData } from '@/lib/api-client'
import type {
  FamilyOption,
  Farmer,
  FarmerDetails,
  FarmerOption,
  RosterEntry,
  VillageOption,
} from './types'

export const FARMERS_BASE = '/api/v1/farmers'
export const ROSTER_BASE = '/api/v1/season-roster'

/** The roster lives under the same root because roster changes show up in the master list too. */
export const farmerKeys = {
  all: ['farmers'] as const,
  list: (farmingSeasonId: string | undefined) =>
    [...farmerKeys.all, 'list', farmingSeasonId ?? null] as const,
  detail: (id: string) => [...farmerKeys.all, 'detail', id] as const,
  options: () => [...farmerKeys.all, 'options'] as const,
  families: () => [...farmerKeys.all, 'families'] as const,
  roster: (farmingSeasonId: string) => [...farmerKeys.all, 'roster', farmingSeasonId] as const,
}

/** Every farmer; `farmingSeasonId` adds each farmer's roster status for that season. */
export const farmersQueryOptions = (farmingSeasonId?: string) =>
  queryOptions({
    queryKey: farmerKeys.list(farmingSeasonId),
    queryFn: () =>
      getData<Farmer[]>(FARMERS_BASE, { params: farmingSeasonId ? { farmingSeasonId } : {} }),
    staleTime: 30_000,
  })

export const farmerDetailsQueryOptions = (id: string) =>
  queryOptions({
    queryKey: farmerKeys.detail(id),
    queryFn: () => getData<FarmerDetails>(`${FARMERS_BASE}/${id}`),
    staleTime: 30_000,
  })

export const farmerOptionsQueryOptions = () =>
  queryOptions({
    queryKey: farmerKeys.options(),
    queryFn: () => getData<FarmerOption[]>(`${FARMERS_BASE}/options`),
    staleTime: 30_000,
  })

export const familyOptionsQueryOptions = () =>
  queryOptions({
    queryKey: farmerKeys.families(),
    queryFn: () => getData<FamilyOption[]>(`${FARMERS_BASE}/families/options`),
    staleTime: 30_000,
  })

/** Same cache entry as the masters village picker; the API also sends each village's station. */
export const villageOptionsQueryOptions = () =>
  queryOptions({
    queryKey: masterKeys.options('villages', {}),
    queryFn: () => getData<VillageOption[]>(`${MASTERS_BASE}/villages/options`, { params: {} }),
    staleTime: 60_000,
  })

export const rosterQueryOptions = (farmingSeasonId: string) =>
  queryOptions({
    queryKey: farmerKeys.roster(farmingSeasonId),
    queryFn: () => getData<RosterEntry[]>(ROSTER_BASE, { params: { farmingSeasonId } }),
    staleTime: 30_000,
  })
