import { db, type MonitoringRecord } from './db';

const TIMEOUT_MS = 60_000;

type Outcome = 'synced' | 'error' | 'retry' | 'stop';

// Convierte la carga de Dexie al formato que espera la API
function toFormData(record: MonitoringRecord): FormData {
  const { location, photo } = record;
  const body = new FormData();
  body.set('id', record.id);
  body.set('fieldId', String(record.fieldId));
  body.set('pest', record.pest);
  body.set('count', String(record.count));
  body.set('observation', record.observation);
  body.set('recordedAt', record.recordedAt);
  if (location) {
    body.set('lat', String(location.lat));
    body.set('lon', String(location.lon));
    body.set('accuracy', String(location.accuracy));
  }
  if (photo) {
    body.set(
      'photo',
      new Blob([photo.bytes], { type: photo.type }),
      'photo.jpg',
    );
  }
  return body;
}

async function sendRecord(record: MonitoringRecord): Promise<Outcome> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let status: number;
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/monitoring-records`,
      { method: 'POST', body: toFormData(record), signal },
    );
    status = response.status;
  } catch {
    return signal.aborted ? 'retry' : 'stop'; // Fetch solo falla cuando no llega respuesta (60 seg o no hay señal)
  }

  if (status === 200 || status === 201) return 'synced';
  if (status === 429) return 'stop'; // Muchos pedidos
  if (status === 408 || status >= 500) return 'retry'; // Tardó mucho o falla del servidor
  return 'error';
}

// Busca pendientes y las envía de a una
async function sendAll(includeErrors: boolean): Promise<void> {
  const statuses = includeErrors ? ['pending', 'error'] : ['pending'];
  const records = await db.monitoringRecords
    .where('status')
    .anyOf(statuses)
    .toArray();

  for (const record of records) {
    const outcome = await sendRecord(record);
    if (outcome === 'stop') return;
    if (outcome === 'retry') continue;
    await db.monitoringRecords.update(record.id, { status: outcome }); // NOSONAR: se espera para que la próxima pasada no la reenvíe
  }
}

let last: Promise<void> = Promise.resolve();
let waiting: Promise<void> | null = null;
let retryErrors = false;

// Un envío a la vez y como máximo uno esperando
export async function syncRecords(includeErrors = false): Promise<void> {
  if (includeErrors) retryErrors = true;
  if (waiting !== null) return waiting; // Nunca hay más de un envío esperando

  waiting = last.then(() => {
    const withErrors = retryErrors;
    waiting = null;
    retryErrors = false;
    return sendAll(withErrors);
  });
  last = waiting.catch(() => undefined);
  return waiting;
}
