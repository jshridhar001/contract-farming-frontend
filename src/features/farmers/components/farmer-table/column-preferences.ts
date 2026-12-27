import type { ColumnOrderState, ColumnVisibilityState } from '@tanstack/react-table'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type ColumnPreferences = {
  columnVisibility: ColumnVisibilityState
  columnOrder: ColumnOrderState
}

type SavedColumns = {
  hiddenColumnIds: string[]
  columnOrder: string[]
}

type ColumnPreferencesState = {
  /** Only a default someone saved is persisted, so changes to `builtIn` reach everyone else. */
  saved: SavedColumns | null
  builtIn: SavedColumns
  setDefaults: (preferences: ColumnPreferences) => void
  /** Drops the saved default and goes back to the table's built-in columns. */
  clearDefaults: () => void
}

/**
 * A saved default for which columns a table shows and in what order, kept in localStorage.
 * `builtInHiddenColumnIds` is the default until someone saves their own.
 */
export function createColumnPreferencesStore(
  storageKey: string,
  builtInHiddenColumnIds: string[] = [],
) {
  const builtIn: SavedColumns = { hiddenColumnIds: builtInHiddenColumnIds, columnOrder: [] }

  return create<ColumnPreferencesState>()(
    persist(
      (set) => ({
        saved: null,
        builtIn,
        setDefaults: ({ columnVisibility, columnOrder }) =>
          set({
            saved: {
              hiddenColumnIds: Object.entries(columnVisibility)
                .filter(([, visible]) => !visible)
                .map(([id]) => id),
              columnOrder,
            },
          }),
        clearDefaults: () => set({ saved: null }),
      }),
      {
        name: storageKey,
        version: 3,
        storage: createJSONStorage(() => localStorage),
        partialize: ({ saved }) => ({ saved }),
        // Earlier versions stored the columns flat and could not tell a save from the built-in.
        migrate: (persisted) => {
          const old = persisted as SavedColumns
          const isBuiltIn =
            old.columnOrder.length === 0 &&
            old.hiddenColumnIds.every((id) => builtInHiddenColumnIds.includes(id))
          return { saved: isBuiltIn ? null : old }
        },
      },
    ),
  )
}

export type ColumnPreferencesStore = ReturnType<typeof createColumnPreferencesStore>

export function readColumnPreferences(store: ColumnPreferencesStore): ColumnPreferences {
  const { saved, builtIn } = store.getState()
  const { hiddenColumnIds, columnOrder } = saved ?? builtIn
  return {
    columnVisibility: Object.fromEntries(hiddenColumnIds.map((id) => [id, false])),
    columnOrder,
  }
}

/** Farmer columns both tables hide until someone turns them on. */
const HIDDEN_FARMER_COLUMN_IDS = [
  'accountNumber',
  'mobile',
  'aadhar',
  'pan',
  'bankName',
  'bankAccountNumber',
  'ifsc',
  'accountType',
  'state',
  'district',
  'policeStation',
  'pincode',
  'postOffice',
  'village',
]

export const masterColumnPreferences = createColumnPreferencesStore(
  'farmers-master.columns.v1',
  HIDDEN_FARMER_COLUMN_IDS,
)
export const contractedColumnPreferences = createColumnPreferencesStore(
  'farmers-contracted.columns.v1',
  [...HIDDEN_FARMER_COLUMN_IDS, 'contractCount'],
)

/** Contract columns both contract tables hide until someone turns them on. */
const HIDDEN_CONTRACT_COLUMN_IDS = [
  'accountNumber',
  'seedSize',
  'requested',
  'remaining',
  'document',
]

export const acreContractColumnPreferences = createColumnPreferencesStore(
  'seed-contracts-acres.columns.v1',
  HIDDEN_CONTRACT_COLUMN_IDS,
)
export const bagContractColumnPreferences = createColumnPreferencesStore(
  'seed-contracts-bags.columns.v1',
  [...HIDDEN_CONTRACT_COLUMN_IDS, 'bagsPerAcre'],
)

/** Requisition columns both requisition tables hide until someone turns them on. */
const HIDDEN_REQUISITION_COLUMN_IDS = ['accountNumber', 'seedSize', 'remarks']

export const acreRequisitionColumnPreferences = createColumnPreferencesStore(
  'seed-requisitions-acres.columns.v1',
  HIDDEN_REQUISITION_COLUMN_IDS,
)
export const bagRequisitionColumnPreferences = createColumnPreferencesStore(
  'seed-requisitions-bags.columns.v1',
  HIDDEN_REQUISITION_COLUMN_IDS,
)

/** Hidden in both cold storage tables so the row action stays in view on a laptop. */
const HIDDEN_COLD_STORAGE_COLUMN_IDS = ['createdAt', 'createdBy', 'updatedAt']

export const facilityStockColumnPreferences = createColumnPreferencesStore(
  'cold-storage-stock.columns.v1',
  HIDDEN_COLD_STORAGE_COLUMN_IDS,
)
export const nikasiColumnPreferences = createColumnPreferencesStore(
  'cold-storage-nikasi.columns.v1',
  HIDDEN_COLD_STORAGE_COLUMN_IDS,
)

export const dispatchTruckColumnPreferences = createColumnPreferencesStore(
  'dispatch-trucks.columns.v1',
  [
    'grossWeightKg',
    'tareWeightKg',
    'weightSlipNumber',
    'driverMobileNumber',
    'remarks',
    'createdAt',
    'createdBy',
    'updatedAt',
  ],
)
export const dispatchLineColumnPreferences = createColumnPreferencesStore(
  'dispatch-lines.columns.v1',
)
export const stockTransferLineColumnPreferences = createColumnPreferencesStore(
  'stock-transfer-lines.columns.v1',
)

/** Hidden until someone turns them on, so the field list stays readable. */
export const farmerFieldColumnPreferences = createColumnPreferencesStore(
  'farmer-fields.columns.v1',
  ['accountNumber', 'village', 'geoLocation'],
)

/** Hidden until someone turns them on, so the plantation list stays readable. */
export const plantationColumnPreferences = createColumnPreferencesStore(
  'plantations.columns.v1',
  ['accountNumber', 'createdAt', 'updatedAt'],
)

/** Hidden until someone turns them on, so the irrigation list stays readable. */
export const irrigationColumnPreferences = createColumnPreferencesStore(
  'irrigations.columns.v1',
  ['accountNumber', 'createdAt', 'updatedAt'],
)

/** Hidden until someone turns them on, so the rouging list stays readable. */
export const rougingColumnPreferences = createColumnPreferencesStore(
  'rougings.columns.v1',
  ['accountNumber', 'createdAt', 'updatedAt'],
)

/** Hidden until someone turns them on, so the spraying list stays readable. */
export const sprayingColumnPreferences = createColumnPreferencesStore(
  'spraying.columns.v1',
  ['accountNumber'],
)
