import { ImageResponse } from 'next/og';

export const BRAND_COLOR = '#234036';

// Se sirve en /icon/192 y /icon/512; manifest.ts apunta a esas URLs
export function generateImageMetadata() {
  return [192, 512].map((px) => ({
    id: String(px),
    size: { width: px, height: px },
    contentType: 'image/png',
  }));
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const px = Number(await id);
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: BRAND_COLOR,
        color: '#ffffff',
        fontSize: px * 0.5,
        fontWeight: 700,
      }}
    >
      T
    </div>,
    { width: px, height: px },
  );
}
