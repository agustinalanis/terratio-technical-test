// @ts-check
// Corre después de `next build`: compila src/app/sw.ts a public/sw.js con la lista de archivos a precachear
import { randomUUID } from 'node:crypto';
import { serwist } from '@serwist/next/config';

// Una revisión nueva por build hace que el service worker vuelva a pedir la página al servidor
const revision = randomUUID();

export default serwist({
  swSrc: 'src/app/sw.ts',
  swDest: 'public/sw.js',
  // En Vercel las páginas prerenderizadas no quedan como .html donde Serwist las busca: se listan a mano
  precachePrerendered: false,
  additionalPrecacheEntries: [{ url: '/', revision }],
});
