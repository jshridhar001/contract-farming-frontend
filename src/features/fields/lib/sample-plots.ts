import geographiclib from 'geographiclib-geodesic'
import { stringifyFeatureCollection } from './geo-json'
import { roundedAcresFromSquareMeters, SQUARE_METERS_PER_ACRE } from './geo-metrics'
import type { FieldFeatureCollection, LngLat } from './geo-types'
import { surveyFromCollection } from './field-survey'

const { Geodesic } = geographiclib
const geod = Geodesic.WGS84

const destination = (lat: number, lng: number, bearing: number, meters: number): LngLat => {
  const next = geod.Direct(lat, lng, bearing, meters)
  return [next.lon2 ?? lng, next.lat2 ?? lat]
}

/** Axis-aligned WGS84 rectangle centred on a Punjab coordinate. */
export function rectangleAround(lat: number, lng: number, widthM: number, heightM: number): LngLat[] {
  const halfW = widthM / 2
  const halfH = heightM / 2
  const west = destination(lat, lng, 270, halfW)
  const east = destination(lat, lng, 90, halfW)
  const sw = destination(west[1], west[0], 180, halfH)
  const se = destination(east[1], east[0], 180, halfH)
  const ne = destination(east[1], east[0], 0, halfH)
  const nw = destination(west[1], west[0], 0, halfH)
  return [sw, se, ne, nw, sw]
}

function collectionFor(ring: LngLat[], name: string): FieldFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: { type: 'Polygon', coordinates: [ring] },
        properties: { name },
      },
    ],
  }
}

/**
 * Square plot whose surveyed acres, rounded to 2 decimals, equal `targetAcres`.
 * Used only for sample field rows until a fields API exists.
 */
export function samplePlotGeoLocation(
  lat: number,
  lng: number,
  targetAcres: number,
  name: string,
): string {
  const target = Number(targetAcres.toFixed(2))
  let low = 1
  let high = Math.sqrt(targetAcres * SQUARE_METERS_PER_ACRE) * 2
  let match: LngLat[] | null = null

  const acresOf = (side: number) => {
    const ring = rectangleAround(lat, lng, side, side)
    const survey = surveyFromCollection(collectionFor(ring, name))
    return { ring, acres: survey?.acres ?? roundedAcresFromSquareMeters(0) }
  }

  for (let i = 0; i < 32; i++) {
    const side = (low + high) / 2
    const { ring, acres } = acresOf(side)
    if (acres === target) match = ring
    if (acres < target) low = side
    else high = side
  }

  if (!match) {
    for (let side = low; side <= high + 0.05; side += 0.01) {
      const { ring, acres } = acresOf(side)
      if (acres === target) {
        match = ring
        break
      }
    }
  }

  if (!match) {
    throw new Error(`Could not size sample plot ${name} to ${target.toFixed(2)} acres`)
  }
  return stringifyFeatureCollection(collectionFor(match, name))
}
