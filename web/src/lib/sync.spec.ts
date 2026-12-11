import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from './db';
import { syncRecords } from './sync';

// Reemplaza a la API
const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal('fetch', fetchMock);

const response = (status: number) => new Response(null, { status }); // Respuesta falsa
const networkError = new TypeError('Failed to fetch'); // No hubo respuesta

// Guarda carga pendiente en Dexie
const addRecord = (id: string) =>
  db.monitoringRecords.add({
    id,
    fieldId: 1,
    pest: 'Isoca',
    count: 3,
    observation: '',
    photo: null,
    location: null,
    recordedAt: '2026-12-11T10:00:00Z',
    status: 'pending',
  });

// Busca y devuelve el estado de la carga
const statusOf = async (id: string) =>
  (await db.monitoringRecords.get(id))?.status;

// Dice qué cargas se mandaron, en orden
const sentIds = () =>
  fetchMock.mock.calls.map(([, init]) =>
    (init?.body as FormData | undefined)?.get('id'),
  );

// Borra todo
beforeEach(async () => {
  fetchMock.mockReset();
  await db.monitoringRecords.clear();
});

describe('syncRecords', () => {
  it(`1. Si se corta la respuesta, reenvía con el mismo id`, async () => {
    await addRecord('a');
    fetchMock.mockRejectedValueOnce(networkError);
    fetchMock.mockResolvedValueOnce(response(200));

    await syncRecords();
    expect(await statusOf('a')).toBe('pending');

    await syncRecords();
    expect(await statusOf('a')).toBe('synced');
    expect(sentIds()).toEqual(['a', 'a']);
  });

  it(`2. Sin señal frena y todas siguen pendientes`, async () => {
    await addRecord('a');
    await addRecord('b');
    fetchMock.mockRejectedValue(networkError);

    await syncRecords();

    expect(sentIds()).toEqual(['a']); // Solo intenta enviar 'a'
    expect(await statusOf('a')).toBe('pending');
    expect(await statusOf('b')).toBe('pending');
  });

  it(`3. Una rechazada no traba al resto y solo el botón reintenta`, async () => {
    await addRecord('a');
    await addRecord('b');

    fetchMock.mockResolvedValueOnce(response(400)); // Rechaza la a
    fetchMock.mockResolvedValue(response(201)); // Acepta las demás

    await syncRecords();
    expect(await statusOf('a')).toBe('error');
    expect(await statusOf('b')).toBe('synced');

    await syncRecords(); // Automático: no la reintenta porque está en error, no en pendiente
    expect(await statusOf('a')).toBe('error');

    await syncRecords(true); // Botón: sí
    expect(await statusOf('a')).toBe('synced');
  });

  it(`4. Si ya se está enviando una carga, no la manda de nuevo`, async () => {
    await addRecord('a');
    // Simula que la API no contestó
    let respond: (value: Response) => void = () => undefined;
    fetchMock.mockReturnValue(
      new Promise((resolve) => {
        respond = resolve;
      }),
    );

    const first = syncRecords();
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled()); // Espera a que el envío arranque
    const others = [syncRecords(), syncRecords()]; // Llegan dos nuevos avisos
    respond(response(201));
    await Promise.all([first, ...others]);

    expect(sentIds()).toEqual(['a']);
  });
});
