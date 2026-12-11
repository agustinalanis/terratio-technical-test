import type { Location } from '../lib/use-gps';

// Los 5 puntos de prueba del PDF
const TEST_POINTS: (Location & { name: string })[] = [
  { name: '1. Centro de La Loma 1', lat: -27.2064, lon: -61.185, accuracy: 10 },
  {
    name: '2. Borde La Loma 1 / La Loma 2',
    lat: -27.2064,
    lon: -61.1799,
    accuracy: 30,
  },
  { name: '3. Centro de Callejón', lat: -27.206, lon: -61.17, accuracy: 10 },
  {
    name: '4. Centro de Callejón, GPS malo',
    lat: -27.206,
    lon: -61.17,
    accuracy: 100,
  },
  {
    name: '5. Entre lotes, en el camino',
    lat: -27.2104,
    lon: -61.175,
    accuracy: 10,
  },
];

type Props = {
  simulated: Location | null;
  onChange: (location: Location | null) => void;
  onSubmit: (data: FormData) => void;
};

const gridStyle = { display: 'grid', gap: 8, marginTop: 12 };
const controlStyle = { minHeight: 44, fontSize: 16 };

export function SimulatedLocation({
  simulated,
  onChange,
  onSubmit,
}: Readonly<Props>) {
  return (
    <>
      {simulated && (
        <div
          style={{
            ...gridStyle,
            padding: 12,
            background: '#fde68a',
            color: '#451a03',
          }}
        >
          <strong>Ubicación simulada activa: no se usa el GPS</strong>
          <button
            type="button"
            style={controlStyle}
            onClick={() => onChange(null)}
          >
            Volver al GPS
          </button>
        </div>
      )}
      {/* La key cierra el panel y rearma el formulario con la ubicación elegida */}
      <details key={JSON.stringify(simulated)} style={{ marginTop: 12 }}>
        <summary style={{ padding: '12px 0' }}>Simular ubicación</summary>
        <div style={gridStyle}>
          {TEST_POINTS.map(({ name, ...location }) => (
            <button
              key={name}
              type="button"
              style={controlStyle}
              onClick={() => onChange(location)}
            >
              {name}
            </button>
          ))}
        </div>
        <form action={onSubmit} style={gridStyle}>
          <label style={{ display: 'grid' }}>
            <span>Latitud</span>
            <input
              name="lat"
              type="number"
              step="any"
              min={-90}
              max={90}
              required
              defaultValue={simulated?.lat}
              style={controlStyle}
            />
          </label>
          <label style={{ display: 'grid' }}>
            <span>Longitud</span>
            <input
              name="lon"
              type="number"
              step="any"
              min={-180}
              max={180}
              required
              defaultValue={simulated?.lon}
              style={controlStyle}
            />
          </label>
          <label style={{ display: 'grid' }}>
            <span>Precisión (metros)</span>
            <input
              name="accuracy"
              type="number"
              step="any"
              min={1}
              required
              defaultValue={simulated?.accuracy}
              style={controlStyle}
            />
          </label>
          <button type="submit" style={controlStyle}>
            Usar esta ubicación
          </button>
        </form>
      </details>
    </>
  );
}
