import type { Feature, Polygon } from 'geojson';
import type { Detection } from '../lib/detect-field';
import type { Location } from '../lib/use-gps';

type Props = {
  detection: Detection | null;
  location: Location | null;
  error: string | null;
  simulated: boolean;
};

const nameOf = (field: Feature<Polygon>) => String(field.properties?.name);

function headline(detection: Detection) {
  if (detection.status === 'assigned') {
    return `Estás en ${nameOf(detection.field)}`;
  }
  if (detection.status === 'outside') return 'Fuera de todo lote';
  return `Lote sin confirmar. Puede ser: ${detection.candidates.map(nameOf).join(' o ')}`;
}

export function FieldStatus({
  detection,
  location,
  error,
  simulated,
}: Readonly<Props>) {
  return (
    <div className="card" style={{ gap: 4 }}>
      <output className="status-title">
        {detection && headline(detection)}
        {!detection && !error && 'Buscando ubicación…'}
      </output>
      {location && (
        <div className="muted">
          Precisión: {Math.round(location.accuracy)} m
          {simulated && ' (ubicación simulada)'}
        </div>
      )}
      {error && (
        <div role="alert" className="alert">
          {error}
        </div>
      )}
    </div>
  );
}
