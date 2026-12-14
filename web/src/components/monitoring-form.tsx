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
      setPickedId(null); // Vuelve al lote detectado por el GPS
      setStatus('saved');
    } catch {
      setStatus('error'); // No se limpia el form; el usuario puede reintentar
    }
  };

  return (
    <form onSubmit={(event) => void save(event)} className="card form">
      <h2>Nueva carga</h2>
      <label className="label">
        <span>Lote</span>
        <select
          name="fieldId"
          required
          value={pickedId ?? detectedId}
          onChange={(event) => setPickedId(event.target.value)}
          className="control"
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
      <label className="label">
        <span>Plaga</span>
        <select name="pest" required defaultValue="" className="control">
          <option value="" disabled>
            Elegí una plaga
          </option>
          {PESTS.map((pest) => (
            <option key={pest}>{pest}</option>
          ))}
        </select>
      </label>
      <label className="label">
        <span>Conteo (0 a 50)</span>
        <input
          name="count"
          type="number"
          inputMode="numeric"
          min={0}
          max={50}
          required
          className="control"
        />
      </label>
      <label className="label">
        <span>Observación (opcional)</span>
        <textarea name="observation" rows={3} className="control" />
      </label>
      <label className="label">
        <span>Foto (opcional)</span>
        <input
          name="photo"
          type="file"
          accept="image/*"
          capture="environment"
          className="control"
        />
      </label>
      <button
        type="submit"
        disabled={status === 'saving'}
        className="button button-primary"
      >
        {status === 'saving' ? 'Guardando…' : 'Guardar'}
      </button>
      {status === 'saved' && (
        <output className="success">Carga guardada en el teléfono.</output>
      )}
      {status === 'error' && (
        <div role="alert" className="alert">
          No se pudo guardar. Probá de nuevo o sin la foto.
        </div>
      )}
    </form>
  );
}
