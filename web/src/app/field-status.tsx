import type { Feature, Polygon } from 'geojson';
import type { Detection } from '../lib/detect-field';
import type { Location } from '../lib/use-gps';

type Props = {
  detection: Detection | null;
  location: Location | null;
  error: string | null;
};

const nameOf = (field: Feature<Polygon>) => String(field.properties?.name);

function headline(detection: Detection) {
  if (detection.status === 'assigned') {
    return `Estás en ${nameOf(detection.field)}`;
  }
  if (detection.status === 'outside') return 'Fuera de todo lote';
  return `Lote sin confirmar. Puede ser: ${detection.candidates.map(nameOf).join(' o ')}`;
}

export function FieldStatus({ detection, location, error }: Readonly<Props>) {
  return (
    <div style={{ padding: '12px 0' }}>
      <output style={{ display: 'block', fontSize: 20, fontWeight: 700 }}>
        {detection && headline(detection)}
        {!detection && !error && 'Buscando ubicación…'}
      </output>
      {location && <div>Precisión: {Math.round(location.accuracy)} m</div>}
      {error && (
        <div role="alert" style={{ color: '#b91c1c' }}>
          {error}
        </div>
      )}
    </div>
  );
}
