'use client';

import { liveQuery } from 'dexie';
import { useEffect, useState } from 'react';
import { type CachedFields, db } from '../lib/db';
import { refreshFields } from '../lib/fields';

export default function Home() {
  // undefined: todavía leyendo Dexie; null: nunca se descargaron lotes
  const [cached, setCached] = useState<CachedFields | null>();
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    void refreshFields();
    const subscription = liveQuery(() => db.fields.get('current')).subscribe({
      next: (row) => setCached(row ?? null),
      error: () => setStorageError(true),
    });
    return () => subscription.unsubscribe();
  }, []);

  if (storageError) {
    return (
      <main>
        No se pudo leer el almacenamiento del teléfono. Revisá que no estés en
        navegación privada.
      </main>
    );
  }
  if (cached === undefined) return <main>Cargando…</main>;
  if (cached === null) {
    return (
      <main>
        No hay lotes guardados. Abrí la app con señal una vez para descargarlos.
      </main>
    );
  }

  return (
    <main>
      <p>{cached.fields.features.length} lotes guardados:</p>
      <ul>
        {cached.fields.features.map((field) => (
          <li key={String(field.properties?.id)}>
            {String(field.properties?.name)}
          </li>
        ))}
      </ul>
    </main>
  );
}
