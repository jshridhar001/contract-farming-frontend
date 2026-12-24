import {
  formatHectares,
  formatPerimeter,
  polygonArea,
  polygonCenter,
  polygonPerimeter,
  roundedAcresFromSquareMeters,
} from './geo-metrics'
import { parseStoredGeoLocation } from './geo-json'
import type { FieldFeatureCollection, LngLat } from './geo-types'

export type LatLngTuple = [number, number]

export type FieldSurveyPolygon = {
  outer: LatLngTuple[]
  holes: LatLngTuple[][]
}

export type FieldSurvey = {
  data: FieldFeatureCollection
  areaSquareMeters: number
  perimeterMeters: number
  acres: number
  hectaresLabel: string
  acresLabel: string
  perimeterLabel: string
  center: LatLngTuple
  polygons: FieldSurveyPolygon[]
}

const openRing = (ring: LngLat[]): LngLat[] => {
  if (
    ring.length > 1 &&
    ring[0][0] === ring[ring.length - 1][0] &&
    ring[0][1] === ring[ring.length - 1][1]
  ) {
    return ring.slice(0, -1)
  }
  return ring
}

const toLatLng = (ring: LngLat[]): LatLngTuple[] => openRing(ring).map(([lng, lat]) => [lat, lng])

export function surveyFromCollection(data: FieldFeatureCollection): FieldSurvey | null {
  let areaSquareMeters = 0
  let perimeterMeters = 0
  const polygons: FieldSurveyPolygon[] = []

  for (const feature of data.features) {
    const rings = feature.geometry.coordinates
    const outer = rings[0]
    if (!outer) continue
    areaSquareMeters += polygonArea(rings)
    perimeterMeters += polygonPerimeter(rings)
    polygons.push({
      outer: toLatLng(outer),
      holes: rings.slice(1).map(toLatLng),
    })
  }

  if (polygons.length === 0 || areaSquareMeters <= 0) return null

  const acres = roundedAcresFromSquareMeters(areaSquareMeters)
  const firstOuter = data.features[0]?.geometry.coordinates[0]
  const center = firstOuter ? polygonCenter(firstOuter) : polygons[0]?.outer[0]
  if (!center) return null

  return {
    data,
    areaSquareMeters,
    perimeterMeters,
    acres,
    hectaresLabel: formatHectares(areaSquareMeters),
    acresLabel: `${acres.toFixed(2)} acres`,
    perimeterLabel: formatPerimeter(perimeterMeters),
    center,
    polygons,
  }
}

export function getFieldSurvey(geoLocation: string | null | undefined): FieldSurvey | null {
  const data = parseStoredGeoLocation(geoLocation)
  return data ? surveyFromCollection(data) : null
}

export function formatCoordinates(lat: number, lng: number) {
  const latHemisphere = lat >= 0 ? 'N' : 'S'
  const lngHemisphere = lng >= 0 ? 'E' : 'W'
  return `${Math.abs(lat).toFixed(5)}°${latHemisphere}, ${Math.abs(lng).toFixed(5)}°${lngHemisphere}`
}
