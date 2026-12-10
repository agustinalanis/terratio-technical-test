import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { detectField } from './detect-field';

const fields = JSON.parse(
  readFileSync(
    new URL('../../../api/data/lotes.geojson', import.meta.url),
    'utf8',
  ),
);

// Devuelve estado y nombre de lotes (comparar más fácil)
function detect(lat: number, lon: number, accuracy: number) {
  const result = detectField(lat, lon, accuracy, fields);
  if (result.status === 'assigned') {
    return { status: result.status, names: [result.field.properties?.nombre] };
  }
  if (result.status === 'ambiguous') {
    return {
      status: result.status,
      names: result.candidates.map((f) => f.properties?.nombre),
    };
  }
  return { status: result.status, names: [] };
}

describe('detectField: puntos de prueba del PDF', () => {
  it('1. centro de La Loma 1 asigna La Loma 1', () => {
    expect(detect(-27.2064, -61.185, 10)).toEqual({
      status: 'assigned',
      names: ['La Loma 1'],
    });
  });

  it('2. borde entre La Loma 1 y 2 no asigna', () => {
    const { status, names } = detect(-27.2064, -61.1799, 30);
    expect(status).toBe('ambiguous');
    expect(names.sort((a, b) => a.localeCompare(b))).toEqual([
      'La Loma 1',
      'La Loma 2',
    ]);
  });

  it('3. centro de Callejon asigna Callejon', () => {
    expect(detect(-27.206, -61.17, 10)).toEqual({
      status: 'assigned',
      names: ['Callejón'],
    });
  });

  it('4. centro de Callejon pero con GPS malo no asigna', () => {
    expect(detect(-27.206, -61.17, 100)).toEqual({
      status: 'ambiguous',
      names: ['Callejón', 'La Loma 2'],
    });
  });

  it('5. en el camino queda fuera de todo lote', () => {
    expect(detect(-27.2104, -61.175, 10)).toEqual({
      status: 'outside',
      names: [],
    });
  });

  it('6. afuera pero cerca de un solo lote pregunta (decisión)', () => {
    expect(detect(-27.2104, -61.175, 50)).toEqual({
      status: 'ambiguous',
      names: ['La Loma 2'],
    });
  });
});
