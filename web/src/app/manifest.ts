import type { MetadataRoute } from 'next';
import { BRAND_COLOR } from './icon';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Terratio',
    short_name: 'Terratio',
    description: 'Monitoreo de plagas en el lote, con o sin señal.',
    lang: 'es',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: BRAND_COLOR,
    icons: [
      { src: '/icon/192', sizes: '192x192', type: 'image/png' },
      { src: '/icon/512', sizes: '512x512', type: 'image/png' },
    ],
  };
}
