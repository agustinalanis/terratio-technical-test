import { readFile } from 'node:fs/promises';
import pg from 'pg';

type FieldFeature = {
  properties: { id: number; nombre: string; cultivo: string };
  geometry: object;
};

const file = new URL('../../data/lotes.geojson', import.meta.url);
const { features } = JSON.parse(await readFile(file, 'utf8')) as {
  features: FieldFeature[];
};

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
try {
  await Promise.all(
    features.map(({ properties, geometry }) =>
      pool.query(
        `INSERT INTO fields (id, name, crop, geometry)
         VALUES ($1, $2, $3, ST_SetSRID(ST_GeomFromGeoJSON($4), 4326))
         ON CONFLICT (id) DO UPDATE
         SET name = EXCLUDED.name,
             crop = EXCLUDED.crop,
             geometry = EXCLUDED.geometry`,
        [
          properties.id,
          properties.nombre,
          properties.cultivo,
          JSON.stringify(geometry),
        ],
      ),
    ),
  );
  console.log(`Seeded ${features.length} fields`);
} finally {
  await pool.end();
}
