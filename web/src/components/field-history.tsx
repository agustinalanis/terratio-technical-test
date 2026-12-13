import type { Feature, Polygon } from 'geojson';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchFieldHistory, type HistoryRecord } from '../lib/field-history';

type Props = {
  field: Feature<Polygon>;
  onClose: () => void;
};

export function FieldHistory({ field, onClose }: Readonly<Props>) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [records, setRecords] = useState<HistoryRecord[] | null>(null);
  const [failed, setFailed] = useState(false);

  const fieldId = Number(field.properties?.id);

  // Pide el historial
  const load = useCallback(() => {
    setFailed(false);
    fetchFieldHistory(fieldId)
      .then(setRecords)
      .catch(() => setFailed(true));
  }, [fieldId]);

  useEffect(() => {
    dialogRef.current?.showModal();
    load();
  }, [load]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="field-history-title"
      className="sheet"
    >
      {/* sticky: "Cerrar" queda a mano aunque la lista sea larga */}
      <header className="sheet-header">
        <h2 id="field-history-title">
          Historial de {String(field.properties?.name)}
        </h2>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="button"
        >
          Cerrar
        </button>
      </header>
      <div className="sheet-body">
        {failed && (
          <div className="form">
            <div role="alert" className="alert">
              No se pudo cargar el historial. Revisá la señal.
            </div>
            <button type="button" onClick={load} className="button">
              Reintentar
            </button>
          </div>
        )}
        {!failed && !records && <output className="muted">Cargando…</output>}
        {records?.length === 0 && (
          <div className="muted">Este lote todavía no tiene cargas.</div>
        )}
        <ul className="records">
          {records?.map((record) => (
            <li key={record.id} className="record">
              <strong>
                {record.pest}: {record.count}
              </strong>
              <div className="muted">
                {new Date(record.recordedAt).toLocaleString('es-AR', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })}
                {record.hasPhoto && ' · con foto'}
              </div>
              {record.observation && <div>{record.observation}</div>}
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
