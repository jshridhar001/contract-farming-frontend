import type { ColumnDef } from '@tanstack/react-table'
import type { DataTableFeatures } from '@/components/shared/data-table/table-hook'
import type { MasterParams, MasterRecord, MasterResourceKey } from '../api/types'
import type { FieldDef, FieldValues } from './fields'

/** A parent picker above the table, e.g. "All states". */
export type ListFilterSelectDef = {
  param: string
  label: string
  resource: MasterResourceKey
  /** Options params from the other filters; `null` hides the filter until its parent is set. */
  params?: (filters: MasterParams) => MasterParams | null
  /** Filters whose change clears this one. */
  dependsOn?: ReadonlyArray<string>
}

export type ListFilterDef<TRow> = ListFilterSelectDef & {
  /** The row's id for this parent; rows are kept when it equals the picked option. */
  getValue: (row: TRow) => string | null | undefined
}

/** Everything the generic list, form and dialogs need to manage one master. */
export type MasterResource<TRow extends MasterRecord> = {
  key: MasterResourceKey
  /** Singular, capitalised: "Police station". */
  label: string
  pluralLabel: string
  description: string
  searchPlaceholder: string
  /** Text the search box matches, case-insensitively. */
  searchValues: (row: TRow) => ReadonlyArray<string | null | undefined>
  /** Lists and creates are scoped to the selected season. */
  seasonScoped?: boolean
  filters?: ReadonlyArray<ListFilterDef<TRow>>
  /** Resource-specific columns; status, last updated and actions are added for every master. */
  // `any` cell value, as `columnHelper.columns()` returns, so accessors of any type can mix.
  columns: ReadonlyArray<ColumnDef<DataTableFeatures, TRow, any>>
  fields: ReadonlyArray<FieldDef>
  toValues: (row: TRow) => FieldValues
  /** Labels for the row's current picks, so inactive parents still display when editing. */
  toLabels?: (row: TRow) => Record<string, string>
  describe: (row: TRow) => string
}
