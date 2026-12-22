import { createAppColumnHelper } from '@/components/shared/data-table/table-hook'
import { formatDecimal, formatNumber } from '@/lib/format'
import { PlaceCell, PrimaryCell } from '../components/master-cells'
import {
  FINANCE_COST_DRIVER_LABELS,
  FINANCE_COST_DRIVERS,
  type BagType,
  type District,
  type DistrictRef,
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

const stateFilter = <TRow,>(getValue: ListFilterDef<TRow>['getValue']): ListFilterDef<TRow> => ({
  param: 'stateId',
  label: 'All states',
  resource: 'states',
  getValue,
})

const districtFilter = <TRow,>(
  getValue: ListFilterDef<TRow>['getValue'],
): ListFilterDef<TRow> => ({
  param: 'districtId',
  label: 'All districts',
  resource: 'districts',
  params: (filters): MasterParams => (filters.stateId ? { stateId: filters.stateId } : {}),
  dependsOn: ['stateId'],
  getValue,
})

type DistrictOwned = { districtId: string; district: DistrictRef }

/** State and district filters for rows that belong to a district. */
const districtFilters = <TRow extends DistrictOwned>() => [
  stateFilter<TRow>((row) => row.district.state.id),
  districtFilter<TRow>((row) => row.districtId),
]

/** District name, with its state underneath. */
function districtColumn<TRow extends DistrictOwned>(
  helper: ReturnType<typeof createAppColumnHelper<TRow>>,
) {
  return helper.accessor((row) => row.district.name, {
    id: 'district',
    header: 'District',
    sortFn: 'text',
    cell: ({ row }) => (
      <PlaceCell name={row.original.district.name} parent={row.original.district.state.name} />
    ),
  })
}

// --- STATES ---

const stateColumns = createAppColumnHelper<State>()

export const statesResource: MasterResource<State> = {
  key: 'states',
  label: 'State',
  pluralLabel: 'States',
  description: 'Top of the address hierarchy. Each state has a unique 2-letter code.',
  searchPlaceholder: 'Search name or code',
  searchValues: (row) => [row.name, row.code],
  columns: [
    stateColumns.accessor('name', {
      header: 'State',
      sortFn: 'text',
      cell: ({ getValue }) => <PrimaryCell>{getValue()}</PrimaryCell>,
    }),
    stateColumns.accessor('code', { header: 'Code', sortFn: 'text' }),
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
  searchValues: (row) => [row.name, row.code],
  filters: [stateFilter((row) => row.stateId)],
  columns: [
    districtColumns.accessor('name', {
      header: 'District',
      sortFn: 'text',
      cell: ({ getValue }) => <PrimaryCell>{getValue()}</PrimaryCell>,
    }),
    districtColumns.accessor((row) => row.state.name, {
      id: 'state',
      header: 'State',
      sortFn: 'text',
      cell: ({ getValue }) => <PlaceCell name={getValue()} />,
    }),
    districtColumns.accessor((row) => row.code ?? undefined, {
      id: 'code',
      header: 'Code',
      sortFn: 'text',
      sortUndefined: 'last',
      cell: ({ getValue }) => getValue() ?? <span className="text-muted-foreground">—</span>,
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
    searchValues: (row) => [row.name],
    filters: districtFilters<TRow>(),
    columns: [
      helper.accessor((row) => row.name, {
        id: 'name',
        header: config.label,
        sortFn: 'text',
        cell: ({ getValue }) => <PrimaryCell>{getValue()}</PrimaryCell>,
      }),
      districtColumn(helper),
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
  searchValues: (row) => [row.code],
  filters: districtFilters<Pincode>(),
  columns: [
    pincodeColumns.accessor('code', {
      header: 'Pincode',
      sortFn: 'alphanumeric',
      cell: ({ getValue }) => <PrimaryCell>{getValue()}</PrimaryCell>,
    }),
    districtColumn(pincodeColumns),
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
  searchValues: (row) => [row.name],
  filters: districtFilters<PostOffice>(),
  columns: [
    postOfficeColumns.accessor('name', {
      header: 'Post office',
      sortFn: 'text',
      cell: ({ getValue }) => <PrimaryCell>{getValue()}</PrimaryCell>,
    }),
    postOfficeColumns.accessor((row) => row.pincode.code, {
      id: 'pincode',
      header: 'Pincode',
      sortFn: 'alphanumeric',
    }),
    districtColumn(postOfficeColumns),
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
  searchValues: (row) => [row.name],
  filters: districtFilters<Village>(),
  columns: [
    villageColumns.accessor('name', {
      header: 'Village',
      sortFn: 'text',
      cell: ({ getValue }) => <PrimaryCell>{getValue()}</PrimaryCell>,
    }),
    districtColumn(villageColumns),
    villageColumns.accessor((row) => row.station?.name, {
      id: 'station',
      header: 'Station',
      sortFn: 'text',
      sortUndefined: 'last',
      cell: ({ getValue }) => <PlaceCell name={getValue()} />,
    }),
    villageColumns.accessor((row) => row.policeStation?.name, {
      id: 'policeStation',
      header: 'Police station',
      sortFn: 'text',
      sortUndefined: 'last',
      cell: ({ getValue }) => <PlaceCell name={getValue()} />,
    }),
    villageColumns.accessor((row) => row.postOffice?.name, {
      id: 'postOffice',
      header: 'Post office',
      sortFn: 'text',
      sortUndefined: 'last',
      cell: ({ row, getValue }) => <PlaceCell name={getValue()} parent={row.original.pincode?.code} />,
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
    searchValues: (row) => [row.name],
    columns: [
      helper.accessor('name', {
        header: 'Name',
        sortFn: 'text',
        cell: ({ getValue }) => <PrimaryCell>{getValue()}</PrimaryCell>,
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
  searchValues: (row) => [row.name],
  columns: [
    bagTypeColumns.accessor('name', {
      header: 'Name',
      sortFn: 'text',
      cell: ({ getValue }) => <PrimaryCell>{getValue()}</PrimaryCell>,
    }),
    bagTypeColumns.accessor('weightPerBagKg', {
      id: 'weight',
      header: 'Empty bag weight (kg)',
      sortFn: 'basic',
      meta: { align: 'end' },
      cell: ({ getValue }) => formatDecimal(getValue()),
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
  searchValues: (row) => [row.variety.name, row.seedSize.name],
  seasonScoped: true,
  filters: [
    {
      param: 'varietyId',
      label: 'All varieties',
      resource: 'varieties',
      getValue: (row) => row.varietyId,
    },
  ],
  columns: [
    varietySeedSizeColumns.accessor((row) => row.variety.name, {
      id: 'variety',
      header: 'Variety',
      sortFn: 'text',
      cell: ({ getValue }) => <PrimaryCell>{getValue()}</PrimaryCell>,
    }),
    varietySeedSizeColumns.accessor((row) => row.seedSize.name, {
      id: 'seedSize',
      header: 'Seed size',
      sortFn: 'alphanumeric',
    }),
    varietySeedSizeColumns.accessor('seedBagsPerAcre', {
      id: 'bags',
      header: 'Bags / acre',
      sortFn: 'basic',
      meta: { align: 'end' },
      cell: ({ getValue }) => formatNumber(getValue()),
    }),
    varietySeedSizeColumns.accessor('buyBackSeedRate', {
      id: 'buyBack',
      header: 'Buy-back rate',
      sortFn: 'basic',
      meta: { align: 'end' },
      cell: ({ getValue }) => formatDecimal(getValue()),
    }),
    varietySeedSizeColumns.accessor('withoutSubsidySeedRate', {
      id: 'withoutSubsidy',
      header: 'Without-subsidy rate',
      sortFn: 'basic',
      meta: { align: 'end' },
      cell: ({ getValue }) => formatDecimal(getValue()),
    }),
    varietySeedSizeColumns.accessor('salePricePerBag', {
      id: 'salePrice',
      header: 'Sale price / bag',
      sortFn: 'basic',
      meta: { align: 'end' },
      cell: ({ getValue }) => formatDecimal(getValue()),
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
  searchValues: (row) => [row.name],
  seasonScoped: true,
  columns: [
    financeParticularColumns.accessor('sortOrder', {
      header: 'Order',
      sortFn: 'basic',
      meta: { align: 'end' },
      cell: ({ getValue }) => formatNumber(getValue()),
    }),
    financeParticularColumns.accessor('name', {
      header: 'Particular',
      sortFn: 'text',
      cell: ({ getValue }) => <PrimaryCell>{getValue()}</PrimaryCell>,
    }),
    financeParticularColumns.accessor((row) => FINANCE_COST_DRIVER_LABELS[row.costDriver], {
      id: 'costDriver',
      header: 'Charged on',
      sortFn: 'text',
    }),
    financeParticularColumns.accessor('rate', {
      header: 'Rate',
      sortFn: 'basic',
      meta: { align: 'end' },
      cell: ({ getValue }) => formatDecimal(getValue()),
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
