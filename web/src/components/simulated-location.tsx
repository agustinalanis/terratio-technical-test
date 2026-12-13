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

export function SimulatedLocation({
  simulated,
  onChange,
  onSubmit,
}: Readonly<Props>) {
  return (
    <>
      {simulated && (
        <div className="banner">
          <strong>Ubicación simulada activa: no se usa el GPS</strong>
          <button
            type="button"
            className="button"
            onClick={() => onChange(null)}
          >
            Volver al GPS
          </button>
        </div>
      )}
      {/* La key cierra el panel y rearma el formulario con la ubicación elegida */}
      <details key={JSON.stringify(simulated)}>
        <summary>Simular ubicación</summary>
        <div className="tools">
          {TEST_POINTS.map(({ name, ...location }) => (
            <button
              key={name}
              type="button"
              className="button"
              onClick={() => onChange(location)}
            >
              {name}
            </button>
          ))}
        </div>
        <form action={onSubmit} className="form" style={{ marginTop: 12 }}>
          <label className="label">
            <span>Latitud</span>
            <input
              name="lat"
              type="number"
              step="any"
              min={-90}
              max={90}
              required
              defaultValue={simulated?.lat}
              className="control"
            />
          </label>
          <label className="label">
            <span>Longitud</span>
            <input
              name="lon"
              type="number"
              step="any"
              min={-180}
              max={180}
              required
              defaultValue={simulated?.lon}
              className="control"
            />
          </label>
          <label className="label">
            <span>Precisión (metros)</span>
            <input
              name="accuracy"
              type="number"
              step="any"
              min={1}
              required
              defaultValue={simulated?.accuracy}
              className="control"
            />
          </label>
          <button type="submit" className="button">
            Usar esta ubicación
          </button>
        </form>
      </details>
    </>
  );
}
