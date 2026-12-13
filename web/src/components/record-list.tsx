import { db, type MonitoringRecord } from '../lib/db';
import { liveQuery } from 'dexie';
import type { FeatureCollection, Polygon } from 'geojson';
import { useEffect, useState } from 'react';

const STATUS = {
  pending: { label: 'Pendiente', className: 'badge badge-pending' },
  synced: { label: 'Sincronizado', className: 'badge badge-synced' },
  error: { label: 'Error', className: 'badge badge-error' },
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
    <section className="card">
      <h2>Cargas</h2>
      {records.length === 0 && <p className="muted">Todavía no hay cargas.</p>}
      <ul className="records">
        {records.map((record) => {
          const { label, className } = STATUS[record.status];
          return (
            <li key={record.id} className="record">
              <div className="record-head">
                <strong>{fieldName(record.fieldId)}</strong>
                <span className={className}>{label}</span>
              </div>
              <div>
                {record.pest}: {record.count}
              </div>
              <div className="muted">
                {new Date(record.recordedAt).toLocaleString('es-AR', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                })}
                {record.photo && ' · con foto'}
              </div>
              {record.observation && <div>{record.observation}</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
