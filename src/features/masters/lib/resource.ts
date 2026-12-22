import type { ColumnDef } from '@tanstack/react-table'
import type { DataTableFeatures } from '@/components/shared/data-table/table-hook'
import type { MasterParams, MasterRecord, MasterResourceKey } from '../api/types'
import type { FieldDef, FieldValues } from './fields'

/** A parent picker above the table, e.g. "All states". */
export type ListFilterDef = {
  param: string
  label: string
  resource: MasterResourceKey
  /** Options params from the other filters; `null` hides the filter until its parent is set. */
  params?: (filters: MasterParams) => MasterParams | null
  /** Filters whose change clears this one. */
  dependsOn?: ReadonlyArray<string>
}

/** Everything the generic list, form and dialogs need to manage one master. */
export type MasterResource<TRow extends MasterRecord> = {
  key: MasterResourceKey
  /** Singular, capitalised: "Police station". */
  label: string
  pluralLabel: string
  description: string
  searchPlaceholder: string
  /** Lists and creates are scoped to the selected season. */
  seasonScoped?: boolean
  filters?: ReadonlyArray<ListFilterDef>
  /** Resource-specific columns; status, last updated and actions are added for every master. */
  columns: ReadonlyArray<ColumnDef<DataTableFeatures, TRow>>
  fields: ReadonlyArray<FieldDef>
  toValues: (row: TRow) => FieldValues
  /** Labels for the row's current picks, so inactive parents still display when editing. */
  toLabels?: (row: TRow) => Record<string, string>
  describe: (row: TRow) => string
}
