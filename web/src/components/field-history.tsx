import type { Feature, Polygon } from 'geojson';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchFieldHistory, type HistoryRecord } from '../lib/field-history';

type Props = {
  field: Feature<Polygon>;
  onClose: () => void;
};

const controlStyle = { minHeight: 44, fontSize: 16 };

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
    load(); // Pide el historial
  }, [load]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="field-history-title"
      style={{
        width: 'min(480px, calc(100% - 32px))',
        maxHeight: '80dvh',
        padding: 0,
        border: 'none',
        borderRadius: 12,
      }}
    >
      {/* sticky: "Cerrar" queda a mano aunque la lista sea larga */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: 16,
          background: 'Canvas',
        }}
      >
        <h2 id="field-history-title" style={{ margin: 0, fontSize: 20 }}>
          Historial de {String(field.properties?.name)}
        </h2>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          style={controlStyle}
        >
          Cerrar
        </button>
      </header>
      <div style={{ padding: '0 16px 16px' }}>
        {failed && (
          <div style={{ display: 'grid', gap: 12 }}>
            <div role="alert" style={{ color: '#b91c1c' }}>
              No se pudo cargar el historial. Revisá la señal.
            </div>
            <button type="button" onClick={load} style={controlStyle}>
              Reintentar
            </button>
          </div>
        )}
        {!failed && !records && <output>Cargando…</output>}
        {records?.length === 0 && <div>Este lote todavía no tiene cargas.</div>}
        <ul
          style={{
            display: 'grid',
            gap: 8,
            margin: 0,
            padding: 0,
            listStyle: 'none',
          }}
        >
          {records?.map((record) => (
            <li
              key={record.id}
              style={{
                padding: 12,
                border: '1px solid #d1d5db',
                borderRadius: 8,
              }}
            >
              <strong>
                {record.pest}: {record.count}
              </strong>
              <div>
                {new Date(record.recordedAt).toLocaleString('es-AR', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })}
                {record.hasPhoto && ' · con foto'}
              </div>
              {record.observation && (
                <div style={{ overflowWrap: 'anywhere' }}>
                  {record.observation}
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
