import { pointToPolygonDistance } from '@turf/turf';
import type { Feature, FeatureCollection, Polygon } from 'geojson';

export type Detection =
  | { status: 'assigned'; field: Feature<Polygon> }
  | { status: 'ambiguous'; candidates: Feature<Polygon>[] }
  | { status: 'outside' };

export function detectField(
  lat: number,
  lon: number,
  accuracy: number,
  fields: FeatureCollection<Polygon>, // Colección de polígonos
): Detection {
  const candidates = fields.features
    .map((field) => ({
      field,
      distance: pointToPolygonDistance([lon, lat], field, { units: 'meters' }),
    }))
    .filter((c) => c.distance < accuracy)
    .sort((a, b) => a.distance - b.distance);

  if (candidates.length === 0) return { status: 'outside' };
  if (candidates.length === 1 && candidates[0].distance < 0) {
    // Único candidato y el punto está adentro
    return { status: 'assigned', field: candidates[0].field };
  }
  return { status: 'ambiguous', candidates: candidates.map((c) => c.field) };
}
