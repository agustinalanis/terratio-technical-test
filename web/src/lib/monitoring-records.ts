import { compressPhoto } from './compress-photo';
import { db } from './db';
import type { Location } from './use-gps';

export async function saveMonitoringRecord(
  data: FormData,
  location: Location | null,
): Promise<void> {
  const recordedAt = new Date().toISOString();

  // Sin foto, el formulario manda un File vacío
  const file = data.get('photo');
  const photo =
    file instanceof File && file.size > 0 ? await compressPhoto(file) : null;

  await db.monitoringRecords.add({
    id: crypto.randomUUID(), // Lo genera el cliente; si se reenvía, la API no duplica
    fieldId: Number(data.get('fieldId')),
    pest: data.get('pest') as string,
    count: Number(data.get('count')),
    observation: data.get('observation') as string,
    photo: photo && { bytes: await photo.arrayBuffer(), type: photo.type },
    location,
    recordedAt,
    status: 'pending',
  });
}
