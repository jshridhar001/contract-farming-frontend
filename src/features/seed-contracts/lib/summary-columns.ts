import { formatDecimal, formatNumber } from '@/lib/format'
import type { SummaryDimension } from '../schemas'
import type { SummaryTotals } from './summary'

export type SummaryColumn = {
  key: keyof SummaryTotals
  label: string
  format: (value: number) => string
}

const SUMMARY_COLUMNS: ReadonlyArray<SummaryColumn> = [
  { key: 'farmers', label: 'Farmers', format: formatNumber },
  { key: 'contracts', label: 'Contracts', format: formatNumber },
  { key: 'acres', label: 'Acres', format: formatDecimal },
  { key: 'bags', label: 'Bags', format: formatNumber },
]

/**
 * The number columns of the summary, shared by the table and its report. By farmer, every row
 * would count one farmer, so that column is left out.
 */
export const summaryColumnsFor = (groupBy: SummaryDimension) =>
  groupBy === 'farmer' ? SUMMARY_COLUMNS.filter(({ key }) => key !== 'farmers') : SUMMARY_COLUMNS
