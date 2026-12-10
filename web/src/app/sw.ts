/// <reference lib="esnext" />
/// <reference lib="webworker" />

import { defaultCache } from '@serwist/next/worker';
import type { PrecacheEntry, SerwistGlobalConfig } from 'serwist';
import {
  Serwist,
  NetworkOnly,
  CacheFirst,
  ExpirationPlugin,
  CacheableResponsePlugin,
} from 'serwist';

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: false, // Espera a tocar actualizar
  clientsClaim: true,
  runtimeCaching: [
    // Tiles del mapa: primero busca en la caché; si no está, lo pide a internet y lo guarda
    // Si no está en la caché y no hay señal, fondo gris
    {
      matcher: ({ url }) => url.origin === 'https://tile.openstreetmap.org',
      handler: new CacheFirst({
        cacheName: 'map-tiles',
        plugins: [
          new CacheableResponsePlugin({ statuses: [200] }),
          new ExpirationPlugin({
            maxEntries: 1000,
            maxAgeSeconds: 30 * 24 * 60 * 60, // 30 días
            purgeOnQuotaError: true,
          }),
        ],
      }),
    },
    // Los datos de API se guardan en Dexie; el SW no los copia
    { matcher: ({ sameOrigin }) => !sameOrigin, handler: new NetworkOnly() },
    ...defaultCache,
  ],
});

serwist.addEventListeners();
