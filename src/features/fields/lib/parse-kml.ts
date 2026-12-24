import { kml } from '@tmcw/togeojson'
import { strFromU8, unzipSync } from 'fflate'
import { stringifyFeatureCollection, toFieldFeatureCollection } from './geo-json'
import type { FieldFeatureCollection, ParseResult } from './geo-types'

export const MAX_BOUNDARY_FILE_BYTES = 2 * 1024 * 1024

const kmlName = (name: string) => name.toLowerCase().endsWith('.kml')
const kmzName = (name: string) => name.toLowerCase().endsWith('.kmz')

export function parseKmlText(xml: string): ParseResult<FieldFeatureCollection> {
  const trimmed = xml.trim()
  if (!trimmed) return { success: false, error: 'KML file is empty.' }

  if (typeof DOMParser === 'undefined') {
    return { success: false, error: 'KML parsing is only available in the browser.' }
  }

  const doc = new DOMParser().parseFromString(trimmed, 'text/xml')
  if (doc.querySelector('parsererror')) {
    return { success: false, error: 'Invalid KML XML.' }
  }

  try {
    return toFieldFeatureCollection(kml(doc))
  } catch {
    return { success: false, error: 'Failed to convert KML to GeoJSON.' }
  }
}

function kmlFromKmz(bytes: Uint8Array): ParseResult<string> {
  try {
    const files = unzipSync(bytes)
    const entry =
      Object.keys(files).find((name) => name.toLowerCase() === 'doc.kml') ??
      Object.keys(files).find((name) => name.toLowerCase().endsWith('.kml'))
    if (!entry || !files[entry]) {
      return { success: false, error: 'KMZ archive does not contain a KML file.' }
    }
    return { success: true, value: strFromU8(files[entry]) }
  } catch {
    return { success: false, error: 'Could not read the KMZ archive.' }
  }
}

export async function parseBoundaryFile(file: File): Promise<ParseResult<FieldFeatureCollection>> {
  if (file.size > MAX_BOUNDARY_FILE_BYTES) {
    return { success: false, error: 'Boundary file must be 2 MB or smaller.' }
  }

  const name = file.name
  if (!kmlName(name) && !kmzName(name)) {
    return { success: false, error: 'Upload a .kml or .kmz plot boundary.' }
  }

  try {
    if (kmzName(name)) {
      const unpacked = kmlFromKmz(new Uint8Array(await file.arrayBuffer()))
      if (!unpacked.success) return unpacked
      return parseKmlText(unpacked.value)
    }
    return parseKmlText(await file.text())
  } catch {
    return { success: false, error: 'Failed to read the boundary file.' }
  }
}

export function geoLocationFromCollection(data: FieldFeatureCollection) {
  return stringifyFeatureCollection(data)
}
