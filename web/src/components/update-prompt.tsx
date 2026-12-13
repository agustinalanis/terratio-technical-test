'use client';

import { useSerwist } from '@serwist/next/react';
import { useEffect, useState } from 'react';

export function UpdatePrompt() {
  const { serwist } = useSerwist();
  const [updateReady, setUpdateReady] = useState(false);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (!serwist) return;
    const onWaiting = () => setUpdateReady(true);
    // La PWA instalada en iOS vuelve de segundo plano sin navegar: sin esto no buscaría la versión nueva
    const checkForUpdate = () => {
      if (document.visibilityState === 'visible') {
        // Falla sin señal; se vuelve a intentar la próxima vez que la app vuelva al frente
        serwist.update().catch(() => undefined);
      }
    };
    serwist.addEventListener('waiting', onWaiting);
    document.addEventListener('visibilitychange', checkForUpdate);
    return () => {
      serwist.removeEventListener('waiting', onWaiting);
      document.removeEventListener('visibilitychange', checkForUpdate);
    };
  }, [serwist]);

  if (!serwist || !updateReady) return null;

  const applyUpdate = () => {
    // Un solo click: cada uno sumaría otro listener y recargaría de nuevo
    setApplying(true);
    // Se escucha recién después del click: `controlling` también se dispara en la primera instalación
    serwist.addEventListener('controlling', () => globalThis.location.reload());
    serwist.messageSkipWaiting();
  };

  return (
    <output className="toast">
      <span>Hay una versión nueva.</span>
      <button
        type="button"
        onClick={applyUpdate}
        disabled={applying}
        className="button"
      >
        Actualizar
      </button>
    </output>
  );
}
