import type {
  FieldFeatureCollection,
  FieldFeatureProperties,
  FieldPolygonFeature,
  LngLat,
  ParseResult,
} from './geo-types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isLngLatPair(value: unknown): value is LngLat {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    typeof value[0] === 'number' &&
    typeof value[1] === 'number' &&
    Number.isFinite(value[0]) &&
    Number.isFinite(value[1])
  )
}

function closePolygonRing(ring: LngLat[]): LngLat[] {
  if (ring.length < 3) return ring
  const first = ring[0]
  const last = ring[ring.length - 1]
  if (!first || !last) return ring
  if (first[0] === last[0] && first[1] === last[1]) return ring
  return [...ring, first]
}

function toLngLat(position: unknown): LngLat | null {
  if (!isLngLatPair(position)) return null
  return [position[0], position[1]]
}

function toPolygonRings(coordinates: unknown): LngLat[][] | null {
  if (!Array.isArray(coordinates) || coordinates.length === 0) return null

  const rings: LngLat[][] = []
  for (const rawRing of coordinates) {
    if (!Array.isArray(rawRing) || rawRing.length < 3) return null
    const ring: LngLat[] = []
    for (const position of rawRing) {
      const pair = toLngLat(position)
      if (!pair) return null
      ring.push(pair)
    }
    rings.push(closePolygonRing(ring))
  }
  return rings
}

function featureProperties(value: unknown): FieldFeatureProperties {
  if (!isRecord(value)) return {}
  const properties: FieldFeatureProperties = {}
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === 'string' || typeof entry === 'number' || entry === undefined) {
      properties[key] = entry
    } else if (entry !== null) {
      properties[key] = String(entry)
    }
  }
  return properties
}

function polygonFeaturesFromGeometry(
  geometry: unknown,
  properties: FieldFeatureProperties,
): FieldPolygonFeature[] {
  if (!isRecord(geometry) || typeof geometry.type !== 'string') return []

  if (geometry.type === 'Polygon') {
    const rings = toPolygonRings(geometry.coordinates)
    if (!rings) return []
    return [{ type: 'Feature', geometry: { type: 'Polygon', coordinates: rings }, properties }]
  }

  if (geometry.type === 'MultiPolygon') {
    if (!Array.isArray(geometry.coordinates)) return []
    const features: FieldPolygonFeature[] = []
    for (const polygonCoords of geometry.coordinates) {
      const rings = toPolygonRings(polygonCoords)
      if (!rings) continue
      features.push({
        type: 'Feature',
        geometry: { type: 'Polygon', coordinates: rings },
        properties,
      })
    }
    return features
  }

  return []
}

/** Keep only polygon boundaries; drop points, lines, and altitude. */
export function toFieldFeatureCollection(value: unknown): ParseResult<FieldFeatureCollection> {
  if (!isRecord(value) || value.type !== 'FeatureCollection' || !Array.isArray(value.features)) {
    return { success: false, error: 'The file did not contain a valid plot boundary.' }
  }

  const features: FieldPolygonFeature[] = []
  for (const feature of value.features) {
    if (!isRecord(feature) || feature.type !== 'Feature') continue
    features.push(...polygonFeaturesFromGeometry(feature.geometry, featureProperties(feature.properties)))
  }

  if (features.length === 0) {
    return { success: false, error: 'KML must include at least one polygon boundary.' }
  }

  return { success: true, value: { type: 'FeatureCollection', features } }
}

export function stringifyFeatureCollection(data: FieldFeatureCollection) {
  return JSON.stringify(data)
}

/** Parse a stored `geoLocation` string. Legacy point strings are unmapped. */
export function parseStoredGeoLocation(raw: string | null | undefined): FieldFeatureCollection | null {
  const trimmed = raw?.trim() ?? ''
  if (!trimmed.startsWith('{')) return null
  try {
    const parsed = toFieldFeatureCollection(JSON.parse(trimmed) as unknown)
    return parsed.success ? parsed.value : null
  } catch {
    return null
  }
}
