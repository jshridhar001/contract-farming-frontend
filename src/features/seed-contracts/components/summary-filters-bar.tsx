import { Button } from '@/components/ui/button'
import { DatePickerInput } from '@/components/ui/date-picker-input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatDateOnlyString, parseDateOnlyString } from '@/lib/date-only'
import {
  ALL,
  EMPTY_FILTERS,
  hasFilters,
  optionsOf,
  WITHOUT_SIZE,
  type FilterableRecord,
  type SummaryFilters,
} from '../lib/filters'

type Option = { value: string; label: string }

export function OptionSelect({
  label,
  options,
  value,
  onChange,
  className = 'w-full',
}: {
  label: string
  options: ReadonlyArray<Option>
  value: string
  onChange: (value: string) => void
  className?: string
}) {
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(next) => {
        if (typeof next === 'string') onChange(next)
      }}
    >
      <SelectTrigger aria-label={label} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

type SummaryFiltersBarProps = {
  /** Every record of the season; the pickers only offer values that occur. */
  contracts: ReadonlyArray<FilterableRecord>
  filters: SummaryFilters
  onChange: (filters: SummaryFilters) => void
  /** What the dates refer to, for screen readers: "Contracted from", "Contracted to". */
  dateLabel?: string
}

export function SummaryFiltersBar({
  contracts,
  filters,
  onChange,
  dateLabel = 'Contracted',
}: SummaryFiltersBarProps) {
  const set = (patch: Partial<SummaryFilters>) => onChange({ ...filters, ...patch })

  const stations = optionsOf(contracts.map((contract) => contract.farmer.station))
  const varieties = optionsOf(contracts.flatMap((contract) => contract.variety ?? []))
  const sizes = optionsOf(contracts.flatMap((contract) => contract.seedSize ?? []))
  const hasUnsized = contracts.some(
    (contract) => contract.variety !== null && contract.seedSize === null,
  )

  return (
    <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-3 xl:flex xl:flex-wrap">
      <OptionSelect
        label="Filter by station"
        className="w-full xl:w-40"
        options={[{ value: ALL, label: 'All stations' }, ...stations]}
        value={filters.stationId}
        onChange={(stationId) => set({ stationId })}
      />
      <OptionSelect
        label="Filter by variety"
        className="w-full xl:w-40"
        options={[{ value: ALL, label: 'All varieties' }, ...varieties]}
        value={filters.varietyId}
        onChange={(varietyId) => set({ varietyId })}
      />
      <OptionSelect
        label="Filter by seed size"
        className="w-full xl:w-40"
        options={[
          { value: ALL, label: 'All seed sizes' },
          ...sizes,
          ...(hasUnsized ? [{ value: WITHOUT_SIZE, label: 'No seed size' }] : []),
        ]}
        value={filters.seedSizeId}
        onChange={(seedSizeId) => set({ seedSizeId })}
      />
      <label className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
        From
        <DatePickerInput
          id="summary-filter-from"
          aria-label={`${dateLabel} from`}
          className="min-w-0"
          max={filters.to || undefined}
          value={parseDateOnlyString(filters.from)}
          onChange={(date) => set({ from: date ? formatDateOnlyString(date) : '' })}
        />
      </label>
      <label className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
        To
        <DatePickerInput
          id="summary-filter-to"
          aria-label={`${dateLabel} to`}
          className="min-w-0"
          min={filters.from || undefined}
          value={parseDateOnlyString(filters.to)}
          onChange={(date) => set({ to: date ? formatDateOnlyString(date) : '' })}
        />
      </label>
      {hasFilters(filters) && (
        <Button variant="ghost" onClick={() => onChange(EMPTY_FILTERS)}>
          Clear filters
        </Button>
      )}
    </div>
  )
}
