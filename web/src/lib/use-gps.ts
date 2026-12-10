import { useEffect, useState } from 'react';

export type Location = { lat: number; lon: number; accuracy: number };

export function useGps() {
  const [location, setLocation] = useState<Location | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const watchId = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setLocation({
          lat: coords.latitude,
          lon: coords.longitude,
          accuracy: coords.accuracy,
        });
        setError(null);
      },
      (gpsError) => {
        if (gpsError.code === gpsError.PERMISSION_DENIED) {
          setLocation(null);
          setError(
            'Permiso de ubicación denegado. Habilitalo, cerrá la app y volvé a abrirla.',
          );
        } else {
          // Corte momentáneo: queda la última ubicación, pero se avisa
          setError('No se pudo actualizar la ubicación.');
        }
      },
      { enableHighAccuracy: true }, // Pide la mejor precisión posible
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  return { location, error };
}
