import type { FeatureCollection, Polygon } from 'geojson';
import { type SubmitEvent, useEffect, useState } from 'react';
import type { Detection } from '../lib/detect-field';
import { saveMonitoringRecord } from '../lib/monitoring-records';
import { syncRecords } from '../lib/sync';
import type { Location } from '../lib/use-gps';

const PESTS = ['Chinche', 'Isoca', 'Trips', 'Arañuela', 'Pulgón'];

type Props = {
  fields: FeatureCollection<Polygon>;
  detection: Detection | null;
  location: Location | null;
};

const labelStyle = { display: 'grid' };
const controlStyle = { minHeight: 44, fontSize: 16 };

export function MonitoringForm({
  fields,
  detection,
  location,
}: Readonly<Props>) {
  const [pickedId, setPickedId] = useState<string | null>(null); // null: no eligió lote a mano
  // idle: en reposo
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>(
    'idle',
  );

  // Detección del lote
  const detectedId =
    detection?.status === 'assigned'
      ? String(detection.field.properties?.id)
      : '';

  // Cierra solo el aviso de guardado
  useEffect(() => {
    if (status !== 'saved') return;
    const timer = setTimeout(() => setStatus('idle'), 4000);
    return () => clearTimeout(timer);
  }, [status]);

  const save = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault(); // No recarga la página
    const form = event.currentTarget;
    setStatus('saving');
    try {
      await saveMonitoringRecord(new FormData(form), location);
      syncRecords().catch(() => undefined);
      form.reset();
      setPickedId(null); // Borra el lote
      setStatus('saved');
    } catch {
      setStatus('error'); // No se limpia el form; el usuario puede reintentar
    }
  };

  return (
    <form
      onSubmit={(event) => void save(event)}
      style={{ display: 'grid', gap: 12, padding: '12px 0' }}
    >
      <label style={labelStyle}>
        <span>Lote</span>
        <select
          name="fieldId"
          required
          value={pickedId ?? detectedId}
          onChange={(event) => setPickedId(event.target.value)}
          style={controlStyle}
        >
          <option value="" disabled>
            Elegí un lote
          </option>
          {fields.features.map(({ properties }) => (
            <option key={properties?.id} value={properties?.id}>
              {properties?.name}
            </option>
          ))}
        </select>
      </label>
      <label style={labelStyle}>
        <span>Plaga</span>
        <select name="pest" required defaultValue="" style={controlStyle}>
          <option value="" disabled>
            Elegí una plaga
          </option>
          {PESTS.map((pest) => (
            <option key={pest}>{pest}</option>
          ))}
        </select>
      </label>
      <label style={labelStyle}>
        <span>Conteo (0 a 50)</span>
        <input
          name="count"
          type="number"
          inputMode="numeric"
          min={0}
          max={50}
          required
          style={controlStyle}
        />
      </label>
      <label style={labelStyle}>
        <span>Observación (opcional)</span>
        <textarea name="observation" rows={3} style={controlStyle} />
      </label>
      <label style={labelStyle}>
        <span>Foto (opcional)</span>
        <input
          name="photo"
          type="file"
          accept="image/*"
          capture="environment"
          style={controlStyle}
        />
      </label>
      <button type="submit" disabled={status === 'saving'} style={controlStyle}>
        {status === 'saving' ? 'Guardando…' : 'Guardar'}
      </button>
      {status === 'saved' && (
        <output>Monitoreo guardado en el teléfono.</output>
      )}
      {status === 'error' && (
        <div role="alert" style={{ color: '#b91c1c' }}>
          No se pudo guardar. Probá de nuevo o sin la foto.
        </div>
      )}
    </form>
  );
}
