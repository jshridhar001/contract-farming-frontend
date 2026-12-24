/**
 * Acre fixture check. Run:
 *   node --experimental-strip-types src/features/fields/lib/geo-metrics.check.ts
 */
import geographiclib from 'geographiclib-geodesic'

const { Geodesic } = geographiclib
import {
  acresFromSquareMeters,
  polygonArea,
  polygonPerimeter,
  roundedAcresFromSquareMeters,
  SQUARE_METERS_PER_ACRE,
} from './geo-metrics.ts'
import { surveyFromCollection } from './field-survey.ts'
import type { FieldFeatureCollection, LngLat } from './geo-types.ts'

const fail = (message: string): never => {
  throw new Error(message)
}

const almost = (actual: number, expected: number, tolerance: number, label: string) => {
  if (Math.abs(actual - expected) > tolerance) {
    fail(`${label}: expected ${expected} ± ${tolerance}, got ${actual}`)
  }
}

// GeographicLib Planimeter0: diamond at the equator.
// GeographicLib points are [lat, lon]; GeoJSON rings are [lng, lat].
const diamond: LngLat[] = [
  [-1, 0],
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]
almost(polygonArea([diamond]), 24619419146, 1, 'equator diamond area')
almost(polygonPerimeter([diamond]), 627598.2731, 1e-3, 'equator diamond perimeter')

// Punjab-scale rectangle built with WGS84 Direct, then measured back.
const geod = Geodesic.WGS84
const originLat = 31.326
const originLng = 75.5762
const widthM = 180
const heightM = 190
const sw: LngLat = [originLng, originLat]
const seDirect = geod.Direct(originLat, originLng, 90, widthM)
const nwDirect = geod.Direct(originLat, originLng, 0, heightM)
const neFromSe = geod.Direct(seDirect.lat2 ?? originLat, seDirect.lon2 ?? originLng, 0, heightM)
const rectangle: LngLat[] = [
  sw,
  [seDirect.lon2 ?? originLng, seDirect.lat2 ?? originLat],
  [neFromSe.lon2 ?? originLng, neFromSe.lat2 ?? originLat],
  [nwDirect.lon2 ?? originLng, nwDirect.lat2 ?? originLat],
  sw,
]

const rectangleArea = polygonArea([rectangle])
const expectedApprox = widthM * heightM
almost(rectangleArea, expectedApprox, 8, 'Punjab rectangle area vs width × height')

const acres = roundedAcresFromSquareMeters(rectangleArea)
if (acres !== Math.round((rectangleArea / SQUARE_METERS_PER_ACRE) * 100) / 100) {
  fail('rounded acres must be half-up to 2 decimals')
}

// A hole must reduce area.
const hole: LngLat[] = [
  [originLng + 0.0003, originLat + 0.0003],
  [originLng + 0.0005, originLat + 0.0003],
  [originLng + 0.0005, originLat + 0.0005],
  [originLng + 0.0003, originLat + 0.0005],
  [originLng + 0.0003, originLat + 0.0003],
]
const withHole = polygonArea([rectangle, hole])
if (!(withHole < rectangleArea)) fail('hole must reduce polygon area')

const collection: FieldFeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: [rectangle] },
      properties: { name: 'Fixture plot' },
    },
  ],
}
const survey = surveyFromCollection(collection)
if (survey == null) {
  throw new Error('survey should parse the fixture rectangle')
}
almost(survey.acres, acres, 0, 'survey acres match rounded geodesic acres')
almost(
  acresFromSquareMeters(survey.areaSquareMeters),
  survey.areaSquareMeters / SQUARE_METERS_PER_ACRE,
  1e-12,
  'exact acre conversion',
)

console.log(
  JSON.stringify(
    {
      rectangleAreaM2: Number(rectangleArea.toFixed(3)),
      rectangleAcres: acres.toFixed(2),
      holeAreaM2: Number(withHole.toFixed(3)),
    },
    null,
    2,
  ),
)
console.log('geo-metrics check passed')
