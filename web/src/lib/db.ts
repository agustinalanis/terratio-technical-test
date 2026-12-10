import Dexie, { type EntityTable } from 'dexie';
import type { FeatureCollection, Polygon } from 'geojson';

export type CachedFields = {
  id: 'current';
  fields: FeatureCollection<Polygon>;
};

export const db = new Dexie('terratio') as Dexie & {
  fields: EntityTable<CachedFields, 'id'>;
};

db.version(1).stores({ fields: 'id' });
