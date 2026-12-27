import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, CircleAlert, ClipboardCheck, Phone, SprayCan } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SeasonGate } from '@/components/shared/season-gate'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { Season } from '@/features/seasons/api/seasons.queries'
import { formatDate, formatDecimal } from '@/lib/format'
import { sprayProgrammeQueryOptions } from '../api/sprays.queries'
import type { SprayProgramme } from '../api/types'
import { dueSprayRow, openVisitRow } from '../lib/schedule'
import { FieldVisitSheet } from './field-visit-sheet'
import { FollowUpSheet } from './follow-up-sheet'
import { SprayDoneSheet } from './spray-done-sheet'
import { SprayScheduleTable } from './spray-schedule-table'

type SpraySchedulePageProps = {
  plantationId: string
}

export function SpraySchedulePage({ plantationId }: SpraySchedulePageProps) {
  return (
    <div className="flex flex-col gap-6">
      <SeasonGate missingDescription="Spray schedules belong to a season. Create the season to start tracking sprays.">
        {(current) => <SeasonSchedule season={current} plantationId={plantationId} />}
      </SeasonGate>
    </div>
  )
}

function SeasonSchedule({
  season,
  plantationId,
}: {
  season: Season
  plantationId: string
}) {
  const programme = useQuery(sprayProgrammeQueryOptions(season, plantationId))
  const [sprayOpen, setSprayOpen] = useState(false)
  const [followUpOpen, setFollowUpOpen] = useState(false)
  const [visitOpen, setVisitOpen] = useState(false)

  if (!programme.data) {
    if (!programme.error) {
      return (
        <div className="flex flex-col gap-4" role="status" aria-label="Loading spray schedule">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      )
    }
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>Could not load this spray schedule</AlertTitle>
          <AlertDescription>{programme.error.message}</AlertDescription>
        </Alert>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link to="/admin/spraying" />}>
            <ArrowLeft />
            Back to spraying
          </Button>
          <Button
            variant="outline"
            disabled={programme.isFetching}
            onClick={() => void programme.refetch()}
          >
            {programme.isFetching ? 'Trying again…' : 'Try again'}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <ScheduleBody
      season={season}
      programme={programme.data}
      sprayOpen={sprayOpen}
      followUpOpen={followUpOpen}
      visitOpen={visitOpen}
      onSprayOpen={setSprayOpen}
      onFollowUpOpen={setFollowUpOpen}
      onVisitOpen={setVisitOpen}
    />
  )
}

function ScheduleBody({
  season,
  programme,
  sprayOpen,
  followUpOpen,
  visitOpen,
  onSprayOpen,
  onFollowUpOpen,
  onVisitOpen,
}: {
  season: Season
  programme: SprayProgramme
  sprayOpen: boolean
  followUpOpen: boolean
  visitOpen: boolean
  onSprayOpen: (open: boolean) => void
  onFollowUpOpen: (open: boolean) => void
  onVisitOpen: (open: boolean) => void
}) {
  const { plantation } = programme
  const canEdit = season.isActive
  const canRecordSpray = Boolean(dueSprayRow(programme))
  const canRecordVisit = Boolean(openVisitRow(programme))
  const planted = formatDate(plantation.startDate)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Spraying"
        description="Schedule filled by the system. Field officers record spray done, follow-up and the late-blight visit."
        actions={
          <Button variant="outline" render={<Link to="/admin/spraying" />}>
            <ArrowLeft />
            All schedules
          </Button>
        }
      />

      <Card className="overflow-visible">
        <CardHeader className="border-b">
          <CardTitle>Schedule (filled by the system)</CardTitle>
          <CardDescription>
            {plantation.field.farmer.name} | {plantation.field.name} | {plantation.variety.name} |{' '}
            {formatDecimal(plantation.acresPlanted)} acres | Planted {planted}
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <SprayScheduleTable rows={programme.rows} />
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          <Button disabled={!canEdit || !canRecordSpray} onClick={() => onSprayOpen(true)}>
            <SprayCan />
            Spray done
          </Button>
          <Button disabled={!canEdit} variant="secondary" onClick={() => onFollowUpOpen(true)}>
            <Phone />
            Follow-up
          </Button>
          <Button
            disabled={!canEdit || !canRecordVisit}
            variant="secondary"
            onClick={() => onVisitOpen(true)}
          >
            <ClipboardCheck />
            Field visit
          </Button>
        </CardFooter>
      </Card>

      <SprayDoneSheet
        open={sprayOpen}
        programme={programme}
        season={season}
        onClose={() => onSprayOpen(false)}
      />
      <FollowUpSheet
        open={followUpOpen}
        programme={programme}
        season={season}
        onClose={() => onFollowUpOpen(false)}
        onSprayDone={() => {
          onFollowUpOpen(false)
          if (dueSprayRow(programme)) onSprayOpen(true)
        }}
      />
      <FieldVisitSheet
        open={visitOpen}
        programme={programme}
        season={season}
        onClose={() => onVisitOpen(false)}
      />
    </div>
  )
}
