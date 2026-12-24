export type LngLat = [number, number]

export type FieldFeatureProperties = Record<string, string | number | undefined>

export type FieldPolygonFeature = {
  type: 'Feature'
  geometry: {
    type: 'Polygon'
    coordinates: LngLat[][]
  }
  properties?: FieldFeatureProperties
}

export type FieldFeatureCollection = {
  type: 'FeatureCollection'
  features: FieldPolygonFeature[]
}

export type ParseResult<T> = { success: true; value: T } | { success: false; error: string }
