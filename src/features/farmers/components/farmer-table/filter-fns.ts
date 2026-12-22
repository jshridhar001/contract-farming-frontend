import { constructFilterFn } from '@tanstack/react-table'

/** The facet key of a cell value; blank values share the empty key. */
export function getFilterValueKey(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value)
}

/** Keeps rows whose value is one of the ticked facet keys; no filter means every value. */
export const selectedValuesFilterFn = constructFilterFn({
  filter: (dataValue, filterValue) => {
    if (!Array.isArray(filterValue)) return true
    return new Set(filterValue.map(String)).has(getFilterValueKey(dataValue))
  },
  autoRemove: (filterValue) => filterValue == null,
})
