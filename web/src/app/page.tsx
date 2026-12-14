'use client';

import { liveQuery } from 'dexie';
import type { Feature, FeatureCollection, Polygon } from 'geojson';
import dynamic from 'next/dynamic'; // Carga un componente más tarde
import { useEffect, useState } from 'react';
import { FieldHistory } from '../components/field-history';
import { FieldStatus } from '../components/field-status';
import { MonitoringForm } from '../components/monitoring-form';
import { MoveFields } from '../components/move-fields';
import { RecordList } from '../components/record-list';
import { SimulatedLocation } from '../components/simulated-location';
import { SyncButton } from '../components/sync-button';
import { type CachedFields, db } from '../lib/db';
import { detectField } from '../lib/detect-field';
import { refreshFields } from '../lib/fields';
import { translateFields } from '../lib/translate-fields';
import { type Location, useGps } from '../lib/use-gps';

const FieldMap = dynamic(
  () => import('../components/field-map').then((module) => module.FieldMap),
  { ssr: false },
);

export default function Home() {
  // undefined: todavía leyendo Dexie; null: nunca se descargaron lotes
  const [cached, setCached] = useState<CachedFields | null>();
  const [storageError, setStorageError] = useState(false);
  const [selectedField, setSelectedField] = useState<Feature<Polygon> | null>(
    null,
  );

  const [simulated, setSimulated] = useState<Location | null>(null);
  const [movedFields, setMovedFields] =
    useState<FeatureCollection<Polygon> | null>(null);

  const gps = useGps();
  const location = simulated ?? gps.location;
  const error = simulated ? null : gps.error; // Oculta el error de GPS si estamos simulando la ubicación

  const changeSimulated = (next: Location | null) => {
    setSimulated(next);
    setMovedFields(null);
  };

  const simulate = (data: FormData) => {
    changeSimulated({
      lat: Number(data.get('lat')),
      lon: Number(data.get('lon')),
      accuracy: Number(data.get('accuracy')),
    });
  };

  useEffect(() => {
    void refreshFields();
    void navigator.storage?.persist(); // Pide al navegador que no se borren los datos si falta espacio
    const subscription = liveQuery(() => db.fields.get('current')).subscribe({
      next: (row) => setCached(row ?? null),
      error: () => setStorageError(true),
    });
    return () => subscription.unsubscribe();
  }, []);

  if (storageError) {
    return (
      <main className="message">
        No se pudo leer el almacenamiento del teléfono. Revisá que no estés en
        navegación privada.
      </main>
    );
  }
  if (cached === undefined) return <main className="message">Cargando…</main>;
  if (cached === null) {
    return (
      <main className="message">
        No hay lotes guardados. Abrí la app con señal una vez para descargarlos.
      </main>
    );
  }

  const fields = movedFields ?? cached.fields;

  const moveFields = () => {
    if (!gps.location) return;
    setSimulated(null); // Trasladar apaga la simulación
    setMovedFields(
      translateFields(cached.fields, gps.location.lat, gps.location.lon),
    );
  };

  const detection =
    location &&
    detectField(location.lat, location.lon, location.accuracy, fields);

  return (
    <>
      <header className="app-header">
        <h1>Terratio</h1>
        <SyncButton />
      </header>
      <main className="layout">
        <div className="stack">
          <FieldStatus
            detection={detection}
            location={location}
            error={error}
            simulated={simulated !== null}
          />
          <FieldMap
            fields={fields}
            location={location}
            onSelect={setSelectedField}
          />
          <section className="card tools">
            <h2>Pruebas</h2>
            <SimulatedLocation
              simulated={simulated}
              onChange={changeSimulated}
              onSubmit={simulate}
            />
            <MoveFields
              moved={movedFields !== null}
              gpsReady={gps.location !== null}
              onMove={moveFields}
              onReset={() => setMovedFields(null)}
            />
          </section>
        </div>
        <div className="stack">
          <MonitoringForm
            fields={fields}
            detection={detection}
            location={location}
          />
          <RecordList fields={fields} />
        </div>
        {selectedField && (
          <FieldHistory
            field={selectedField}
            onClose={() => setSelectedField(null)}
          />
        )}
      </main>
    </>
  );
}
