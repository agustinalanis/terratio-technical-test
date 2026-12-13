import { SerwistProvider } from '@serwist/next/react';
import type { Metadata, Viewport } from 'next';
import { UpdatePrompt } from '../components/update-prompt';
import './globals.css';
import { BRAND_COLOR } from './icon';

export const metadata: Metadata = {
  title: 'Terratio',
  description: 'Monitoreo de plagas en el lote, con o sin señal.',
  appleWebApp: { capable: true, title: 'Terratio', statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  themeColor: BRAND_COLOR,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es">
      <body>
        {/* public/sw.js solo existe después de `pnpm build`. reloadOnOnline borraría un formulario a medio llenar */}
        <SerwistProvider
          swUrl="/sw.js"
          disable={process.env.NODE_ENV === 'development'}
          reloadOnOnline={false}
        >
          {children}
          <UpdatePrompt />
        </SerwistProvider>
      </body>
    </html>
  );
}
