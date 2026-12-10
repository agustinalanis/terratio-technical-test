import type { FeatureCollection, Polygon } from 'geojson';
import { db } from './db';

// Reemplaza los lotes guardados por los del servidor; si algo falla, quedan los que había
export async function refreshFields(): Promise<void> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/fields`);
    if (!response.ok) return;
    const fields: FeatureCollection<Polygon> = await response.json();
    await db.fields.put({ id: 'current', fields });
  } catch {
    // Sin señal, respuesta inválida o error al guardar, fetch lanza error y quedan los lotes que había
  }
}
