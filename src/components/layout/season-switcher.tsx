import { useQuery } from '@tanstack/react-query'
import { CalendarDays } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { seasonsQueryOptions } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason, useSetSelectedSeason } from '@/stores/session-store'

export function SeasonSwitcher() {
  const { data = [] } = useQuery(seasonsQueryOptions())
  const selectedSeason = useSelectedSeason()
  const setSelectedSeason = useSetSelectedSeason()

  // Inactive seasons are hidden, except the one in use so the trigger never goes blank.
  const seasons = data.filter((season) => season.isActive || season.name === selectedSeason)

  return (
    <Select
      items={seasons.map((season) => ({ value: season.name, label: `Season ${season.name}` }))}
      value={selectedSeason}
      disabled={seasons.length === 0}
      onValueChange={(value) => {
        if (typeof value === 'string') setSelectedSeason(value)
      }}
    >
      <SelectTrigger size="sm" aria-label="Farming season" className="min-w-32">
        <CalendarDays className="text-muted-foreground" aria-hidden />
        <SelectValue placeholder="Season" />
      </SelectTrigger>
      <SelectContent align="end">
        {seasons.map((season) => (
          <SelectItem key={season.id} value={season.name}>
            Season {season.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
