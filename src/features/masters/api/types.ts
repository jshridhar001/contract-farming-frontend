/** Path segment under `/api/v1/masters` for each master with the standard CRUD routes. */
export const MASTER_RESOURCES = [
  'states',
  'districts',
  'stations',
  'police-stations',
  'pincodes',
  'post-offices',
  'villages',
  'varieties',
  'seed-sizes',
  'generations',
  'tuber-sizes',
  'facilities',
  'locations',
  'graders',
  'bag-types',
  'variety-seed-sizes',
  'finance-particulars',
] as const

export type MasterResourceKey = (typeof MASTER_RESOURCES)[number]

export const STATUS_FILTERS = ['all', 'active', 'inactive'] as const

export type StatusFilter = (typeof STATUS_FILTERS)[number]

/** Extra list / options query params, e.g. `{ districtId }` or `{ farmingSeasonId }`. */
export type MasterParams = Record<string, string>

export type MasterListFilters = {
  page: number
  pageSize: number
  q: string
  status: StatusFilter
  params: MasterParams
}

/** Active records for pickers. Some resources add parent ids (e.g. `districtId`). */
export type MasterOption = {
  id: string
  name: string
}

type Ref = { id: string; name: string }

type DistrictRef = Ref & { state: Ref }

export type MasterRecord = {
  id: string
  isActive: boolean
  createdById: string
  createdAt: string
  updatedAt: string
}

export type NamedMaster = MasterRecord & { name: string }

export type State = NamedMaster & { code: string }

export type District = NamedMaster & {
  stateId: string
  code: string | null
  state: Ref & { code: string }
}

export type Station = NamedMaster & { districtId: string; district: DistrictRef }

export type PoliceStation = Station

export type Pincode = MasterRecord & { code: string; districtId: string; district: DistrictRef }

export type PostOffice = NamedMaster & {
  districtId: string
  pincodeId: string
  district: DistrictRef
  pincode: { id: string; code: string }
}

export type Village = NamedMaster & {
  districtId: string
  stationId: string | null
  policeStationId: string | null
  postOfficeId: string | null
  pincodeId: string | null
  district: DistrictRef
  station: Ref | null
  policeStation: Ref | null
  postOffice: Ref | null
  pincode: { id: string; code: string } | null
}

export type BagType = NamedMaster & { weightPerBagKg: number }

export type VarietySeedSize = MasterRecord & {
  farmingSeasonId: string
  varietyId: string
  seedSizeId: string
  seedBagsPerAcre: number
  buyBackSeedRate: number
  withoutSubsidySeedRate: number
  salePricePerBag: number
  variety: Ref
  seedSize: Ref
}

export const FINANCE_COST_DRIVERS = [
  'SEED_BAGS',
  'NET_INCOMING_WEIGHT_WITH_BARDANA',
  'ACRES',
  'INCOMING_BAGS',
  'GRADING_BAGS',
  'NET_AMOUNT_PAYABLE',
] as const

export type FinanceCostDriver = (typeof FINANCE_COST_DRIVERS)[number]

export const FINANCE_COST_DRIVER_LABELS: Record<FinanceCostDriver, string> = {
  SEED_BAGS: 'Seed bags dispatched',
  NET_INCOMING_WEIGHT_WITH_BARDANA: 'Net incoming weight (with bardana)',
  ACRES: 'Acres',
  INCOMING_BAGS: 'Incoming bags',
  GRADING_BAGS: 'Grading bags',
  NET_AMOUNT_PAYABLE: 'Net amount payable',
}

export type FinanceParticular = NamedMaster & {
  farmingSeasonId: string
  costDriver: FinanceCostDriver
  rate: number
  sortOrder: number
}

export type TaskScheduleSetting = {
  farmingSeasonId: string
  key: string
  days: number
  createdAt: string
  updatedAt: string
}
