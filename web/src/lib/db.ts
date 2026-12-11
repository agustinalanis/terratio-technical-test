import Dexie, { type EntityTable } from 'dexie';
import type { FeatureCollection, Polygon } from 'geojson';
import type { Location } from './use-gps';

export type CachedFields = {
  id: 'current';
  fields: FeatureCollection<Polygon>;
};

export type MonitoringRecord = {
  id: string;
  fieldId: number;
  pest: string;
  count: number;
  observation: string;
  photo: { bytes: ArrayBuffer; type: string } | null; // ArrayBuffer y no Blob porque Safari puede perder los Blobs guardados en IndexedDB
  location: Location | null;
  recordedAt: string;
  status: 'pending' | 'synced' | 'error';
};

export const db = new Dexie('terratio') as Dexie & {
  fields: EntityTable<CachedFields, 'id'>;
  monitoringRecords: EntityTable<MonitoringRecord, 'id'>;
};

db.version(1).stores({ fields: 'id' });
db.version(2).stores({ monitoringRecords: 'id, status, recordedAt' }); // Índices: campos para buscar y ordenar
