import geographiclib from 'geographiclib-geodesic'
import type { LngLat } from './geo-types'

const { Geodesic } = geographiclib

const geod = Geodesic.WGS84

/** International acre, exact by definition: 4046.8564224 m². */
export const SQUARE_METERS_PER_ACRE = 4046.8564224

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

const ringMeasure = (ring: LngLat[]) => {
  const points = openRing(ring)
  const polygon = geod.Polygon(false)
  for (const [lng, lat] of points) polygon.AddPoint(lat, lng)
  const result = polygon.Compute(false, true)
  return {
    areaSquareMeters: Math.abs(result.area ?? 0),
    perimeterMeters: result.perimeter,
  }
}

/** WGS84 geodesic area of one polygon, minus any hole rings. */
export function polygonArea(rings: LngLat[][]): number {
  if (rings.length === 0) return 0
  const outer = ringMeasure(rings[0] ?? []).areaSquareMeters
  const holes = rings.slice(1).reduce((sum, hole) => sum + ringMeasure(hole).areaSquareMeters, 0)
  return Math.max(0, outer - holes)
}

/** WGS84 geodesic length of every ring, including holes. */
export function polygonPerimeter(rings: LngLat[][]): number {
  return rings.reduce((sum, ring) => sum + ringMeasure(ring).perimeterMeters, 0)
}

export function acresFromSquareMeters(squareMeters: number) {
  return squareMeters / SQUARE_METERS_PER_ACRE
}

/** Half-up to two decimal places. Used for stored and displayed acres. */
export function roundAcres(acres: number) {
  return Math.round(acres * 100) / 100
}

export function roundedAcresFromSquareMeters(squareMeters: number) {
  return roundAcres(acresFromSquareMeters(squareMeters))
}

export function acresInputFromSquareMeters(squareMeters: number) {
  return roundedAcresFromSquareMeters(squareMeters).toFixed(2)
}

export function formatAcres(acres: number) {
  return `${acres.toFixed(2)} acres`
}

export function formatHectares(squareMeters: number) {
  return `${(squareMeters / 10_000).toFixed(2)} ha`
}

export function formatPerimeter(meters: number) {
  if (meters >= 1_000) return `${(meters / 1_000).toFixed(2)} km`
  return `${Math.round(meters)} m`
}

/** Vertex average of the outer ring, as `[lat, lng]` for map display. */
export function polygonCenter(ring: LngLat[]): [number, number] {
  const points = openRing(ring)
  if (points.length === 0) return [0, 0]
  const [lngSum, latSum] = points.reduce(
    ([lng, lat], point) => [lng + point[0], lat + point[1]],
    [0, 0],
  )
  return [latSum / points.length, lngSum / points.length]
}
