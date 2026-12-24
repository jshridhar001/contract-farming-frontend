import { lazy, Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import type { FieldSurveyPolygon } from '../lib/field-survey'

const FieldPlotMap = lazy(() =>
  import('./field-plot-map').then((module) => ({ default: module.FieldPlotMap })),
)

type LazyFieldMapProps = {
  polygons: FieldSurveyPolygon[]
  interactive?: boolean
  className?: string
  label: string
}

/** Loads Leaflet only when a preview or profile actually needs a map. */
export function LazyFieldMap(props: LazyFieldMapProps) {
  return (
    <Suspense fallback={<Skeleton className={props.className ?? 'h-48 w-full rounded-xl'} />}>
      <FieldPlotMap {...props} />
    </Suspense>
  )
}
