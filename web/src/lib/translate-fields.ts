import { bearing, destination, center, distance } from '@turf/turf';
import type { FeatureCollection, Polygon, Position } from 'geojson';

export function translateFields(
  fields: FeatureCollection<Polygon>,
  lat: number,
  lon: number,
): FeatureCollection<Polygon> {
  const origin = center(fields);
  const target: Position = [lon, lat];

  // Define cómo se mueven los vértices
  const move = (vertex: Position) =>
    destination(target, distance(origin, vertex), bearing(origin, vertex))
      .geometry.coordinates;

  return {
    ...fields,
    features: fields.features.map((field) => ({
      ...field,
      geometry: {
        ...field.geometry,
        coordinates: field.geometry.coordinates.map((ring) => ring.map(move)),
      },
    })),
  };
}
