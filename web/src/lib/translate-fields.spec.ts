import { readFileSync } from 'node:fs';
import { area, center, centroid, distance } from '@turf/turf';
import type { FeatureCollection, Polygon } from 'geojson';
import { describe, expect, it } from 'vitest';
import { translateFields } from './translate-fields';

const fields: FeatureCollection<Polygon> = JSON.parse(
  readFileSync(
    new URL('../../../api/data/lotes.geojson', import.meta.url),
    'utf8',
  ),
);
const original = structuredClone(fields); 

const BUENOS_AIRES = { lat: -34.6037, lon: -58.3816 };
const USHUAIA = { lat: -54.8019, lon: -68.303 };
const moved = translateFields(fields, BUENOS_AIRES.lat, BUENOS_AIRES.lon);

function byName(collection: FeatureCollection<Polygon>, name: string) {
  const field = collection.features.find((f) => f.properties?.nombre === name);
  if (!field) throw new Error(`Field ${name} not found`);
  return field;
}

// Distancia entre las dos primeras esquinas: el ancho de Callejón
function callejonWidth(collection: FeatureCollection<Polygon>) {
  const [a, b] = byName(collection, 'Callejón').geometry.coordinates[0];
  return distance(a, b, { units: 'meters' });
}

function loma1Hectares(collection: FeatureCollection<Polygon>) {
  return area(byName(collection, 'La Loma 1')) / 10_000;
}

function loma1ToMonteViejo(collection: FeatureCollection<Polygon>) {
  return distance(
    centroid(byName(collection, 'La Loma 1')),
    centroid(byName(collection, 'Monte Viejo')),
    { units: 'meters' },
  );
}

describe('translateFields: trasladar los lotes a Buenos Aires', () => {
  it('quedan alrededor del GPS', () => {
    const gps = [BUENOS_AIRES.lon, BUENOS_AIRES.lat];
    expect(distance(center(moved), gps, { units: 'meters' })).toBeLessThan(1);
  });

  it('Callejón mantiene su ancho de 60 m', () => {
    expect(Math.abs(callejonWidth(moved) - callejonWidth(fields))).toBeLessThan(
      0.1,
    );
  });

  it('Callejón mantiene su ancho también en Ushuaia (sumando grados quedaría en 39 m)', () => {
    const farSouth = translateFields(fields, USHUAIA.lat, USHUAIA.lon);
    expect(
      Math.abs(callejonWidth(farSouth) - callejonWidth(fields)),
    ).toBeLessThan(0.1);
  });

  it('La Loma 1 mantiene su superficie', () => {
    expect(Math.abs(loma1Hectares(moved) - loma1Hectares(fields))).toBeLessThan(
      0.01,
    );
  });

  it('se mantiene la distancia entre La Loma 1 y Monte Viejo', () => {
    expect(
      Math.abs(loma1ToMonteViejo(moved) - loma1ToMonteViejo(fields)),
    ).toBeLessThan(5);
  });

  it('no modifica los lotes originales', () => {
    expect(fields).toEqual(original);
  });
});
