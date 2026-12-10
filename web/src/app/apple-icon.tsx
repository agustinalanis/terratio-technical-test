import Icon from './icon';

// iOS usa este ícono (apple-touch-icon) antes que los del manifest para "Agregar a inicio"
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return Icon({ id: Promise.resolve(String(size.width)) });
}
