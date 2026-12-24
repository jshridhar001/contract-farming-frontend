import { latLngBounds, type LatLngExpression } from 'leaflet'
import { useEffect, useMemo } from 'react'
import { MapContainer, Polygon, TileLayer, useMap, ZoomControl } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { cn } from '@/lib/utils'
import type { FieldSurveyPolygon, LatLngTuple } from '../lib/field-survey'

const SATELLITE_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'

const PLOT_PATH = {
  color: '#f5c518',
  weight: 3,
  fillColor: '#f5c518',
  fillOpacity: 0.2,
}

type FieldPlotMapProps = {
  polygons: FieldSurveyPolygon[]
  interactive?: boolean
  className?: string
  label: string
}

const allPoints = (polygons: FieldSurveyPolygon[]): LatLngTuple[] =>
  polygons.flatMap((polygon) => [...polygon.outer, ...polygon.holes.flat()])

export function FieldPlotMap({
  polygons,
  interactive = false,
  className,
  label,
}: FieldPlotMapProps) {
  const points = useMemo(() => allPoints(polygons), [polygons])
  const center = points[0]
  const boundaryKey = useMemo(
    () => polygons.map((polygon) => polygon.outer.map((point) => point.join(',')).join(';')).join('|'),
    [polygons],
  )

  if (!center) return null

  return (
    <div className={cn('isolate overflow-hidden rounded-xl bg-muted', className)}>
      <span className="sr-only">{label}</span>
      <MapContainer
        center={center}
        zoom={16}
        zoomControl={false}
        attributionControl={interactive}
        dragging={interactive}
        scrollWheelZoom={interactive}
        doubleClickZoom={interactive}
        boxZoom={interactive}
        keyboard={interactive}
        touchZoom={interactive}
        className={cn('h-full w-full', !interactive && 'pointer-events-none')}
      >
        <TileLayer url={SATELLITE_TILES} attribution="Tiles &copy; Esri" maxZoom={19} />
        {polygons.map((polygon, index) => (
          <Polygon
            key={`${boundaryKey}-${index}`}
            positions={[polygon.outer, ...polygon.holes] as LatLngExpression[][]}
            pathOptions={PLOT_PATH}
          />
        ))}
        {interactive ? <ZoomControl position="bottomright" /> : null}
        <FitBoundary points={points} boundaryKey={boundaryKey} interactive={interactive} />
      </MapContainer>
    </div>
  )
}

function FitBoundary({
  points,
  boundaryKey,
  interactive,
}: {
  points: LatLngTuple[]
  boundaryKey: string
  interactive: boolean
}) {
  const map = useMap()

  useEffect(() => {
    const bounds = latLngBounds(points)
    const syncBounds = () => {
      map.invalidateSize()
      if (!bounds.isValid()) return
      map.fitBounds(bounds, {
        padding: interactive ? [24, 24] : [8, 8],
        maxZoom: 18,
        animate: false,
      })
    }

    syncBounds()
    const frame = requestAnimationFrame(syncBounds)
    const timer = window.setTimeout(syncBounds, 200)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [boundaryKey, interactive, map, points])

  return null
}
