import { useQuery } from '@tanstack/react-query'
import { CircleAlert } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { fieldPlantationsQueryOptions } from '@/features/plantations/api/plantations.queries'
import { seasonsQueryOptions, type Season } from '@/features/seasons/api/seasons.queries'
import { useSelectedSeason } from '@/stores/session-store'
import { sprayProgrammesQueryOptions } from '../api/sprays.queries'
import { SprayingTable } from './spraying-table'

export function SprayingPage() {
  const selectedSeason = useSelectedSeason()
  const { data: seasons } = useQuery(seasonsQueryOptions())
  const season = seasons?.find((candidate) => candidate.name === selectedSeason)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Spraying"
        description={
          season && !season.isActive
            ? `Season ${selectedSeason} is inactive, so spray schedules can be viewed but not changed.`
            : `Late-blight spray schedules for plantations in season ${selectedSeason}. The system fills the due dates.`
        }
      />

      <SeasonGate missingDescription="Spray schedules belong to a season. Create the season to start tracking sprays.">
        {(current) => <SeasonSpraying season={current} />}
      </SeasonGate>
    </div>
  )
}

function SeasonSpraying({ season }: { season: Season }) {
  const programmes = useQuery(sprayProgrammesQueryOptions(season))
  const plantations = useQuery(fieldPlantationsQueryOptions(season))
  const viewKey = `spraying:${season.id}`
  const error = programmes.error ?? plantations.error

  if (!programmes.data || !plantations.data) {
    if (!error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading spray programmes">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    const isFetching = programmes.isFetching || plantations.isFetching
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load spray programmes</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => {
            if (programmes.error) void programmes.refetch()
            if (plantations.error) void plantations.refetch()
          }}
        >
          {isFetching ? 'Trying again…' : 'Try again'}
        </Button>
      </div>
    )
  }

  return <SprayingTable season={season} viewKey={viewKey} programmes={programmes.data} />
}
