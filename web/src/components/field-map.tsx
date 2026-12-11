'use client';

import type { Feature, FeatureCollection, Polygon } from 'geojson';
import { geoJSON } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';
import {
  Circle,
  CircleMarker,
  GeoJSON,
  MapContainer,
  Pane,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import type { Location } from '../lib/use-gps';

type Props = {
  fields: FeatureCollection<Polygon>;
  location: Location | null;
  onSelect: (field: Feature<Polygon>) => void;
};

// Los mismos colores por cultivo que usa el PDF
function fieldStyle(field?: Feature) {
  const color = field?.properties?.crop === 'Maíz' ? '#8a6a14' : '#223d35';
  const fillColor = field?.properties?.crop === 'Maíz' ? '#e9c46a' : '#74b88f';
  return { color, fillColor, fillOpacity: 0.45, weight: 2 };
}

function FitFields({
  fields,
}: Readonly<{ fields: FeatureCollection<Polygon> }>) {
  const map = useMap();

  useEffect(() => {
    map.fitBounds(geoJSON(fields).getBounds());
  }, [map, fields]);

  return null;
}

// Leaflet usa `window` al importarse: cargar con next/dynamic y `ssr: false`
export function FieldMap({ fields, location, onSelect }: Readonly<Props>) {
  if (fields.features.length === 0) return <p>No hay lotes para mostrar.</p>;

  return (
    <MapContainer
      bounds={geoJSON(fields).getBounds()}
      // isolation: los z-index de Leaflet no tapan el aviso "Actualizar"
      style={{ height: '60dvh', isolation: 'isolate' }}
    >
      <FitFields fields={fields} />
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        // Sin esto el tile llega con status 0 y el service worker no lo guarda
        crossOrigin="anonymous"
      />
      {fields.features.map((field) => (
        // <GeoJSON> ignora los cambios de `data`: la key lo redibuja si el lote cambia
        <GeoJSON
          key={JSON.stringify(field)}
          data={field}
          style={fieldStyle}
          eventHandlers={{ click: () => onSelect(field) }}
        >
          <Tooltip permanent direction="center">
            {String(field.properties?.name)}
          </Tooltip>
        </GeoJSON>
      ))}
      {/* z-index mayor al de los nombres de los lotes (650), para que no tapen el punto */}
      {location && (
        <Pane name="location" style={{ zIndex: 660 }}>
          {/* Radio en metros: la precisión del GPS */}
          <Circle
            center={[location.lat, location.lon]}
            radius={location.accuracy}
            interactive={false}
            pathOptions={{ color: '#1d4ed8', weight: 1, fillOpacity: 0.15 }}
          />
          <CircleMarker
            center={[location.lat, location.lon]}
            radius={7}
            interactive={false}
            pathOptions={{
              color: '#ffffff',
              weight: 3,
              fillColor: '#1d4ed8',
              fillOpacity: 1,
            }}
          />
        </Pane>
      )}
    </MapContainer>
  );
}
