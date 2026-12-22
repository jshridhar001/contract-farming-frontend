import { useQuery } from '@tanstack/react-query'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { masterOptionsQueryOptions } from '../api/masters.queries'
import type { MasterParams } from '../api/types'
import type { ListFilterSelectDef } from '../lib/resource'

const ALL = 'all'

type MasterFilterSelectProps = {
  filter: ListFilterSelectDef
  filters: MasterParams
  onChange: (value: string | undefined) => void
}

export function MasterFilterSelect({ filter, filters, onChange }: MasterFilterSelectProps) {
  const params = filter.params ? filter.params(filters) : {}
  const { data = [] } = useQuery({
    ...masterOptionsQueryOptions(filter.resource, params ?? {}),
    enabled: params !== null,
  })
  if (params === null) return null

  const items = [
    { value: ALL, label: filter.label },
    ...data.map((option) => ({ value: option.id, label: option.name })),
  ]

  return (
    <Select
      items={items}
      value={filters[filter.param] ?? ALL}
      onValueChange={(value) => {
        if (typeof value === 'string') onChange(value === ALL ? undefined : value)
      }}
    >
      <SelectTrigger aria-label={filter.label} className="w-full sm:w-48">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="w-auto min-w-(--anchor-width)">
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
