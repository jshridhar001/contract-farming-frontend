import { Badge } from '@/components/ui/badge'
import type { FarmerField } from '../api/types'
import type { FieldSurvey } from '../lib/field-survey'

export function FieldMapDetailsCard({
  field,
  survey,
}: {
  field: FarmerField
  survey: FieldSurvey | null
}) {
  const mapped = survey !== null
  const acres = survey?.acresLabel ?? storedAcresLabel(field.acres)
  const hectares = survey?.hectaresLabel ?? '—'
  const perimeter = survey?.perimeterLabel ?? '—'
  const coords = survey ? formatCardCoordinates(survey.center[0], survey.center[1]) : '—'
  const officerName = field.assignedOfficer.name.trim() || '—'

  return (
    <div className="absolute top-4 left-4 z-10 w-[min(18.5rem,calc(100%-2rem))]">
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold tracking-tight">{field.name}</h1>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">{field.farmer.name}</p>
          </div>
          <Badge
            className={
              mapped
                ? 'h-6 rounded-full bg-primary/10 px-2 text-[11px] font-medium text-primary'
                : 'h-6 rounded-full bg-muted px-2 text-[11px] font-medium text-muted-foreground'
            }
          >
            <span
              className={
                mapped ? 'size-1.5 rounded-full bg-primary' : 'size-1.5 rounded-full bg-muted-foreground'
              }
            />
            {mapped ? 'Mapped' : 'Unmapped'}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-lg bg-primary/10 px-3 py-2.5">
            <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Area</p>
            <p className="mt-1 text-sm font-semibold tracking-tight">{acres}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{hectares}</p>
          </div>
          <div className="rounded-lg border px-3 py-2.5">
            <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Perimeter</p>
            <p className="mt-1 text-sm font-semibold tracking-tight">{perimeter}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Boundary</p>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t pt-3">
          <DetailRow label="Surveyed" value={formatSurveyedAt(field.createdAt)} />
          <DetailRow label="Officer" value={officerName} />
          <DetailRow label="Coords" value={coords} />
        </div>
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[4.75rem_1fr] items-baseline gap-3 text-xs leading-5">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right text-foreground/80">{value}</span>
    </div>
  )
}

function storedAcresLabel(acres: number) {
  if (!Number.isFinite(acres) || acres <= 0) return '—'
  return `${acres.toFixed(2)} acres`
}

function formatCardCoordinates(lat: number, lng: number) {
  const latHemisphere = lat >= 0 ? 'N' : 'S'
  const lngHemisphere = lng >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(4)}°${latHemisphere}, ${Math.abs(lng).toFixed(4)}°${lngHemisphere}`
}

function formatSurveyedAt(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const day = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
  const time = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
    .format(date)
    .toLowerCase()
  return `${day}, ${time}`
}
