import { db, type MonitoringRecord } from '../lib/db';
import { liveQuery } from 'dexie';
import type { FeatureCollection, Polygon } from 'geojson';
import { useEffect, useState } from 'react';

const STATUS = {
  pending: { label: 'Pendiente', background: '#fde68a', color: '#451a03' },
  synced: { label: 'Sincronizado', background: '#bbf7d0', color: '#14532d' },
  error: { label: 'Error', background: '#fecaca', color: '#7f1d1d' },
};

type Props = { fields: FeatureCollection<Polygon> };

export function RecordList({ fields }: Readonly<Props>) {
  const [records, setRecords] = useState<MonitoringRecord[]>([]);

  // Lee y actualiza las cargas guardadas
  useEffect(() => {
    const subscription = liveQuery(() =>
      db.monitoringRecords.orderBy('recordedAt').reverse().toArray(),
    ).subscribe(setRecords);
    return () => subscription.unsubscribe();
  }, []);

  // Busca el nombre del lote y lo muestra
  const fieldName = (id: number): string => {
    const field = fields.features.find(
      ({ properties }) => properties?.id === id,
    );
    return field?.properties?.name ?? `Lote ${id}`;
  };

  return (
    <section>
      <h2 style={{ fontSize: 20 }}>Cargas</h2>
      {records.length === 0 && <p>Todavía no hay cargas.</p>}
      <ul style={{ display: 'grid', gap: 8, padding: 0, listStyle: 'none' }}>
        {records.map((record) => {
          const { label, background, color } = STATUS[record.status];
          return (
            <li
              key={record.id}
              style={{
                padding: 12,
                border: '1px solid #d1d5db',
                borderRadius: 8,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'start',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <strong>{fieldName(record.fieldId)}</strong>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 999,
                    background,
                    color,
                  }}
                >
                  {label}
                </span>
              </div>
              <div>
                {record.pest}: {record.count}
              </div>
              <div>
                {new Date(record.recordedAt).toLocaleString('es-AR', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })}
                {record.photo && ' · con foto'}
              </div>
              {record.observation && (
                <div style={{ overflowWrap: 'anywhere' }}>
                  {record.observation}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
