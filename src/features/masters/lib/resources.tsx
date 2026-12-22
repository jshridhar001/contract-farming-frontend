import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { formatDecimal, formatNumber } from '@/lib/format'
import { PlaceCell, PrimaryCell } from '../components/master-cells'
import {
  FINANCE_COST_DRIVER_LABELS,
  FINANCE_COST_DRIVERS,
  type BagType,
  type District,
  type FinanceParticular,
  type MasterParams,
  type MasterResourceKey,
  type NamedMaster,
  type Pincode,
  type PoliceStation,
  type PostOffice,
  type State,
  type Station,
  type VarietySeedSize,
  type Village,
} from '../api/types'
import type { FieldDef, FieldValues, OptionsFieldDef } from './fields'
import type { ListFilterDef, MasterResource } from './resource'

/** Largest value a `numeric(10, 2)` column holds. */
const MAX_DECIMAL = 99_999_999.99

const nameField: FieldDef = {
  kind: 'text',
  name: 'name',
  label: 'Name',
  required: true,
  maxLength: 100,
}

// --- GEOGRAPHY PICKERS ---

type PickerFlags = Pick<OptionsFieldDef, 'createOnly' | 'formOnly'>

const stateField = (flags: PickerFlags = {}): OptionsFieldDef => ({
  kind: 'options',
  name: 'stateId',
  label: 'State',
  resource: 'states',
  required: true,
  ...flags,
})

const districtField = (flags: PickerFlags = {}): OptionsFieldDef => ({
  kind: 'options',
  name: 'districtId',
  label: 'District',
  resource: 'districts',
  required: true,
  params: (values) => (values.stateId ? { stateId: values.stateId } : null),
  dependsOn: ['stateId'],
  waitingMessage: 'Choose a state first',
  ...flags,
})

const stateFilter: ListFilterDef = { param: 'stateId', label: 'All states', resource: 'states' }

const districtFilter: ListFilterDef = {
  param: 'districtId',
  label: 'All districts',
  resource: 'districts',
  params: (filters): MasterParams => (filters.stateId ? { stateId: filters.stateId } : {}),
  dependsOn: ['stateId'],
}

// --- STATES ---

const stateColumns = createAppColumnHelper<State>()

export const statesResource: MasterResource<State> = {
  key: 'states',
  label: 'State',
  pluralLabel: 'States',
  description: 'Top of the address hierarchy. Each state has a unique 2-letter code.',
  searchPlaceholder: 'Search name or code',
  columns: [
    stateColumns.display({
      id: 'name',
      header: 'State',
      cell: ({ row }) => <PrimaryCell>{row.original.name}</PrimaryCell>,
    }),
    stateColumns.display({ id: 'code', header: 'Code', cell: ({ row }) => row.original.code }),
  ],
  fields: [
    nameField,
    {
      kind: 'text',
      name: 'code',
      label: 'Code',
      required: true,
      uppercase: true,
      maxLength: 2,
      placeholder: 'PB',
      pattern: { regex: /^[A-Z]{2}$/, message: 'Code must be 2 letters, e.g. PB' },
    },
  ],
  toValues: (row) => ({ name: row.name, code: row.code }),
  describe: (row) => row.name,
}

// --- DISTRICTS ---

const districtColumns = createAppColumnHelper<District>()

export const districtsResource: MasterResource<District> = {
  key: 'districts',
  label: 'District',
  pluralLabel: 'Districts',
  description: 'Districts within a state. Stations, pincodes and villages belong to a district.',
  searchPlaceholder: 'Search name or code',
  filters: [stateFilter],
  columns: [
    districtColumns.display({
      id: 'name',
      header: 'District',
      cell: ({ row }) => <PrimaryCell>{row.original.name}</PrimaryCell>,
    }),
    districtColumns.display({
      id: 'state',
      header: 'State',
      cell: ({ row }) => <PlaceCell name={row.original.state.name} />,
    }),
    districtColumns.display({
      id: 'code',
      header: 'Code',
      cell: ({ row }) => row.original.code ?? <span className="text-muted-foreground">—</span>,
    }),
  ],
  fields: [
    stateField(),
    nameField,
    { kind: 'text', name: 'code', label: 'Code (optional)', maxLength: 10 },
  ],
  toValues: (row) => ({ stateId: row.stateId, name: row.name, code: row.code ?? '' }),
  toLabels: (row) => ({ stateId: row.state.name }),
  describe: (row) => row.name,
}

// --- STATIONS AND POLICE STATIONS ---

function districtChildResource<TRow extends Station>(config: {
  key: MasterResourceKey
  label: string
  pluralLabel: string
  description: string
}): MasterResource<TRow> {
  const helper = createAppColumnHelper<TRow>()
  return {
    ...config,
    searchPlaceholder: 'Search name',
    filters: [stateFilter, districtFilter],
    columns: [
      helper.display({
        id: 'name',
        header: config.label,
        cell: ({ row }) => <PrimaryCell>{row.original.name}</PrimaryCell>,
      }),
      helper.display({
        id: 'district',
        header: 'District',
        cell: ({ row }) => (
          <PlaceCell name={row.original.district.name} parent={row.original.district.state.name} />
        ),
      }),
    ],
    fields: [
      stateField({ formOnly: true, createOnly: true }),
      districtField({ createOnly: true }),
      nameField,
    ],
    toValues: (row) => ({
      stateId: row.district.state.id,
      districtId: row.districtId,
      name: row.name,
    }),
    toLabels: (row) => ({ stateId: row.district.state.name, districtId: row.district.name }),
    describe: (row) => row.name,
  }
}

export const stationsResource = districtChildResource<Station>({
  key: 'stations',
  label: 'Station',
  pluralLabel: 'Stations',
  description: 'Operational collection and field stations. Each farmer is linked to a station.',
})

export const policeStationsResource = districtChildResource<PoliceStation>({
  key: 'police-stations',
  label: 'Police station',
  pluralLabel: 'Police stations',
  description: 'Police stations (thanas) used in village addresses.',
})

// --- PINCODES ---

const pincodeColumns = createAppColumnHelper<Pincode>()

export const pincodesResource: MasterResource<Pincode> = {
  key: 'pincodes',
  label: 'Pincode',
  pluralLabel: 'Pincodes',
  description: 'Six-digit postal codes. Post offices are added under a pincode.',
  searchPlaceholder: 'Search pincode',
  filters: [stateFilter, districtFilter],
  columns: [
    pincodeColumns.display({
      id: 'code',
      header: 'Pincode',
      cell: ({ row }) => <PrimaryCell>{row.original.code}</PrimaryCell>,
    }),
    pincodeColumns.display({
      id: 'district',
      header: 'District',
      cell: ({ row }) => (
        <PlaceCell name={row.original.district.name} parent={row.original.district.state.name} />
      ),
    }),
  ],
  fields: [
    stateField({ formOnly: true, createOnly: true }),
    districtField({ createOnly: true }),
    {
      kind: 'text',
      name: 'code',
      label: 'Pincode',
      required: true,
      inputMode: 'numeric',
      maxLength: 6,
      placeholder: '144001',
      pattern: { regex: /^[1-9][0-9]{5}$/, message: 'Pincode must be 6 digits and cannot start with 0' },
    },
  ],
  toValues: (row) => ({ stateId: row.district.state.id, districtId: row.districtId, code: row.code }),
  toLabels: (row) => ({ stateId: row.district.state.name, districtId: row.district.name }),
  describe: (row) => row.code,
}

// --- POST OFFICES ---

const postOfficeColumns = createAppColumnHelper<PostOffice>()

export const postOfficesResource: MasterResource<PostOffice> = {
  key: 'post-offices',
  label: 'Post office',
  pluralLabel: 'Post offices',
  description: 'Post offices, each under one pincode. The district comes from the pincode.',
  searchPlaceholder: 'Search name',
  filters: [stateFilter, districtFilter],
  columns: [
    postOfficeColumns.display({
      id: 'name',
      header: 'Post office',
      cell: ({ row }) => <PrimaryCell>{row.original.name}</PrimaryCell>,
    }),
    postOfficeColumns.display({
      id: 'pincode',
      header: 'Pincode',
      cell: ({ row }) => row.original.pincode.code,
    }),
    postOfficeColumns.display({
      id: 'district',
      header: 'District',
      cell: ({ row }) => (
        <PlaceCell name={row.original.district.name} parent={row.original.district.state.name} />
      ),
    }),
  ],
  fields: [
    stateField({ formOnly: true, createOnly: true }),
    districtField({ formOnly: true, createOnly: true }),
    {
      kind: 'options',
      name: 'pincodeId',
      label: 'Pincode',
      resource: 'pincodes',
      required: true,
      createOnly: true,
      params: (values) => (values.districtId ? { districtId: values.districtId } : null),
      dependsOn: ['districtId'],
      waitingMessage: 'Choose a district first',
    },
    nameField,
  ],
  toValues: (row) => ({
    stateId: row.district.state.id,
    districtId: row.districtId,
    pincodeId: row.pincodeId,
    name: row.name,
  }),
  toLabels: (row) => ({
    stateId: row.district.state.name,
    districtId: row.district.name,
    pincodeId: row.pincode.code,
  }),
  describe: (row) => row.name,
}

// --- VILLAGES ---

const villageColumns = createAppColumnHelper<Village>()

const byDistrict = (values: FieldValues) =>
  values.districtId ? { districtId: values.districtId } : null

export const villagesResource: MasterResource<Village> = {
  key: 'villages',
  label: 'Village',
  pluralLabel: 'Villages',
  description:
    'Villages within a district. Police station, post office and pincode are optional but must be in the same district. The station can be in a neighbouring district.',
  searchPlaceholder: 'Search name',
  filters: [stateFilter, districtFilter],
  columns: [
    villageColumns.display({
      id: 'name',
      header: 'Village',
      cell: ({ row }) => <PrimaryCell>{row.original.name}</PrimaryCell>,
    }),
    villageColumns.display({
      id: 'district',
      header: 'District',
      cell: ({ row }) => (
        <PlaceCell name={row.original.district.name} parent={row.original.district.state.name} />
      ),
    }),
    villageColumns.display({
      id: 'station',
      header: 'Station',
      cell: ({ row }) => <PlaceCell name={row.original.station?.name} />,
    }),
    villageColumns.display({
      id: 'policeStation',
      header: 'Police station',
      cell: ({ row }) => <PlaceCell name={row.original.policeStation?.name} />,
    }),
    villageColumns.display({
      id: 'postOffice',
      header: 'Post office',
      cell: ({ row }) => (
        <PlaceCell name={row.original.postOffice?.name} parent={row.original.pincode?.code} />
      ),
    }),
  ],
  fields: [
    stateField({ formOnly: true }),
    districtField(),
    nameField,
    {
      kind: 'options',
      name: 'stationId',
      label: 'Station',
      resource: 'stations',
      description: 'Any active station, including ones in neighbouring districts.',
    },
    {
      kind: 'options',
      name: 'policeStationId',
      label: 'Police station',
      resource: 'police-stations',
      params: byDistrict,
      dependsOn: ['districtId'],
      waitingMessage: 'Choose a district first',
    },
    {
      kind: 'options',
      name: 'pincodeId',
      label: 'Pincode',
      resource: 'pincodes',
      params: byDistrict,
      dependsOn: ['districtId'],
      waitingMessage: 'Choose a district first',
    },
    {
      kind: 'options',
      name: 'postOfficeId',
      label: 'Post office',
      resource: 'post-offices',
      params: (values) =>
        values.districtId
          ? {
              districtId: values.districtId,
              ...(values.pincodeId ? { pincodeId: values.pincodeId } : {}),
            }
          : null,
      dependsOn: ['districtId', 'pincodeId'],
      waitingMessage: 'Choose a district first',
      description: 'Pick the pincode first to see only its post offices.',
    },
  ],
  toValues: (row) => ({
    stateId: row.district.state.id,
    districtId: row.districtId,
    name: row.name,
    stationId: row.stationId ?? '',
    policeStationId: row.policeStationId ?? '',
    pincodeId: row.pincodeId ?? '',
    postOfficeId: row.postOfficeId ?? '',
  }),
  toLabels: (row) => ({
    stateId: row.district.state.name,
    districtId: row.district.name,
    stationId: row.station?.name ?? '',
    policeStationId: row.policeStation?.name ?? '',
    pincodeId: row.pincode?.code ?? '',
    postOfficeId: row.postOffice?.name ?? '',
  }),
  describe: (row) => row.name,
}

// --- CROP AND OPERATIONS ---

function namedResource(config: {
  key: MasterResourceKey
  label: string
  pluralLabel: string
  description: string
}): MasterResource<NamedMaster> {
  const helper = createAppColumnHelper<NamedMaster>()
  return {
    ...config,
    searchPlaceholder: 'Search name',
    columns: [
      helper.display({
        id: 'name',
        header: 'Name',
        cell: ({ row }) => <PrimaryCell>{row.original.name}</PrimaryCell>,
      }),
    ],
    fields: [nameField],
    toValues: (row) => ({ name: row.name }),
    describe: (row) => row.name,
  }
}

export const varietiesResource = namedResource({
  key: 'varieties',
  label: 'Variety',
  pluralLabel: 'Varieties',
  description: 'Potato varieties grown under contract, e.g. Kufri Jyoti.',
})

export const seedSizesResource = namedResource({
  key: 'seed-sizes',
  label: 'Seed size',
  pluralLabel: 'Seed sizes',
  description: 'Seed size grades, e.g. 45-50 (mm). Rates per variety are set in Variety seed sizes.',
})

export const generationsResource = namedResource({
  key: 'generations',
  label: 'Generation',
  pluralLabel: 'Generations',
  description: 'Seed multiplication generations of a seed lot.',
})

export const tuberSizesResource = namedResource({
  key: 'tuber-sizes',
  label: 'Tuber size',
  pluralLabel: 'Tuber sizes',
  description: 'Tuber size grades used in strip tests and grading.',
})

export const facilitiesResource = namedResource({
  key: 'facilities',
  label: 'Facility',
  pluralLabel: 'Facilities',
  description: 'Cold storages that hold and dispatch seed.',
})

export const locationsResource = namedResource({
  key: 'locations',
  label: 'Location',
  pluralLabel: 'Locations',
  description: 'Places where harvested produce is received.',
})

export const gradersResource = namedResource({
  key: 'graders',
  label: 'Grader',
  pluralLabel: 'Graders',
  description: 'People who grade harvested produce.',
})

const bagTypeColumns = createAppColumnHelper<BagType>()

export const bagTypesResource: MasterResource<BagType> = {
  key: 'bag-types',
  label: 'Bag type',
  pluralLabel: 'Bag types',
  description: 'Empty bag kinds and weights, used to net out produce weight.',
  searchPlaceholder: 'Search name',
  columns: [
    bagTypeColumns.display({
      id: 'name',
      header: 'Name',
      cell: ({ row }) => <PrimaryCell>{row.original.name}</PrimaryCell>,
    }),
    bagTypeColumns.display({
      id: 'weight',
      header: 'Empty bag weight (kg)',
      meta: { align: 'end' },
      cell: ({ row }) => formatDecimal(row.original.weightPerBagKg),
    }),
  ],
  fields: [
    nameField,
    {
      kind: 'number',
      name: 'weightPerBagKg',
      label: 'Empty bag weight (kg)',
      required: true,
      min: 0,
      exclusiveMin: true,
      max: MAX_DECIMAL,
      placeholder: '0.70',
    },
  ],
  toValues: (row) => ({ name: row.name, weightPerBagKg: String(row.weightPerBagKg) }),
  describe: (row) => row.name,
}

// --- SEASON SETTINGS ---

const rateField = (name: string, label: string): FieldDef => ({
  kind: 'number',
  name,
  label,
  required: true,
  min: 0,
  max: MAX_DECIMAL,
  placeholder: '0.00',
})

const varietySeedSizeColumns = createAppColumnHelper<VarietySeedSize>()

export const varietySeedSizesResource: MasterResource<VarietySeedSize> = {
  key: 'variety-seed-sizes',
  label: 'Variety seed size',
  pluralLabel: 'Variety seed sizes',
  description:
    'Which seed sizes each variety comes in this season, with seed bags per acre and per-bag rates.',
  searchPlaceholder: 'Search variety or size',
  seasonScoped: true,
  filters: [{ param: 'varietyId', label: 'All varieties', resource: 'varieties' }],
  columns: [
    varietySeedSizeColumns.display({
      id: 'variety',
      header: 'Variety',
      cell: ({ row }) => <PrimaryCell>{row.original.variety.name}</PrimaryCell>,
    }),
    varietySeedSizeColumns.display({
      id: 'seedSize',
      header: 'Seed size',
      cell: ({ row }) => row.original.seedSize.name,
    }),
    varietySeedSizeColumns.display({
      id: 'bags',
      header: 'Bags / acre',
      meta: { align: 'end' },
      cell: ({ row }) => formatNumber(row.original.seedBagsPerAcre),
    }),
    varietySeedSizeColumns.display({
      id: 'buyBack',
      header: 'Buy-back rate',
      meta: { align: 'end' },
      cell: ({ row }) => formatDecimal(row.original.buyBackSeedRate),
    }),
    varietySeedSizeColumns.display({
      id: 'withoutSubsidy',
      header: 'Without-subsidy rate',
      meta: { align: 'end' },
      cell: ({ row }) => formatDecimal(row.original.withoutSubsidySeedRate),
    }),
    varietySeedSizeColumns.display({
      id: 'salePrice',
      header: 'Sale price / bag',
      meta: { align: 'end' },
      cell: ({ row }) => formatDecimal(row.original.salePricePerBag),
    }),
  ],
  fields: [
    {
      kind: 'options',
      name: 'varietyId',
      label: 'Variety',
      resource: 'varieties',
      required: true,
      createOnly: true,
    },
    {
      kind: 'options',
      name: 'seedSizeId',
      label: 'Seed size',
      resource: 'seed-sizes',
      required: true,
      createOnly: true,
    },
    {
      kind: 'number',
      name: 'seedBagsPerAcre',
      label: 'Seed bags per acre',
      required: true,
      integer: true,
      min: 0,
      exclusiveMin: true,
      max: 10_000,
    },
    rateField('buyBackSeedRate', 'Buy-back seed rate (per bag)'),
    rateField('withoutSubsidySeedRate', 'Without-subsidy seed rate (per bag)'),
    rateField('salePricePerBag', 'Sale price per bag'),
  ],
  toValues: (row) => ({
    varietyId: row.varietyId,
    seedSizeId: row.seedSizeId,
    seedBagsPerAcre: String(row.seedBagsPerAcre),
    buyBackSeedRate: String(row.buyBackSeedRate),
    withoutSubsidySeedRate: String(row.withoutSubsidySeedRate),
    salePricePerBag: String(row.salePricePerBag),
  }),
  toLabels: (row) => ({ varietyId: row.variety.name, seedSizeId: row.seedSize.name }),
  describe: (row) => `${row.variety.name} ${row.seedSize.name}`,
}

const financeParticularColumns = createAppColumnHelper<FinanceParticular>()

export const financeParticularsResource: MasterResource<FinanceParticular> = {
  key: 'finance-particulars',
  label: 'Finance particular',
  pluralLabel: 'Finance particulars',
  description:
    'Charges on the finance report. Each farmer is charged rate × the quantity it is charged on.',
  searchPlaceholder: 'Search name',
  seasonScoped: true,
  columns: [
    financeParticularColumns.display({
      id: 'sortOrder',
      header: 'Order',
      meta: { align: 'end' },
      cell: ({ row }) => formatNumber(row.original.sortOrder),
    }),
    financeParticularColumns.display({
      id: 'name',
      header: 'Particular',
      cell: ({ row }) => <PrimaryCell>{row.original.name}</PrimaryCell>,
    }),
    financeParticularColumns.display({
      id: 'costDriver',
      header: 'Charged on',
      cell: ({ row }) => FINANCE_COST_DRIVER_LABELS[row.original.costDriver],
    }),
    financeParticularColumns.display({
      id: 'rate',
      header: 'Rate',
      meta: { align: 'end' },
      cell: ({ row }) => formatDecimal(row.original.rate),
    }),
  ],
  fields: [
    nameField,
    {
      kind: 'choice',
      name: 'costDriver',
      label: 'Charged on',
      required: true,
      choices: FINANCE_COST_DRIVERS.map((driver) => ({
        value: driver,
        label: FINANCE_COST_DRIVER_LABELS[driver],
      })),
    },
    rateField('rate', 'Rate'),
    {
      kind: 'number',
      name: 'sortOrder',
      label: 'Display order',
      required: true,
      integer: true,
      min: 0,
      max: 10_000,
      defaultValue: '0',
      description: 'Lower numbers appear first on the finance report.',
    },
  ],
  toValues: (row) => ({
    name: row.name,
    costDriver: row.costDriver,
    rate: String(row.rate),
    sortOrder: String(row.sortOrder),
  }),
  describe: (row) => row.name,
}
