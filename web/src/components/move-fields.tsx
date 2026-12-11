type Props = {
  moved: boolean;
  gpsReady: boolean;
  onMove: () => void;
  onReset: () => void;
};

const buttonStyle = { minHeight: 44, fontSize: 16, width: '100%' };

export function MoveFields({
  moved,
  gpsReady,
  onMove,
  onReset,
}: Readonly<Props>) {
  if (moved) {
    return (
      <div
        style={{
          display: 'grid',
          gap: 8,
          marginTop: 12,
          padding: 12,
          background: '#fde68a',
          color: '#451a03',
        }}
      >
        <strong>Lotes trasladados a tu ubicación</strong>
        <button type="button" style={buttonStyle} onClick={onReset}>
          Volver a los lotes originales
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      style={{ ...buttonStyle, marginTop: 12 }}
      onClick={onMove}
      disabled={!gpsReady}
    >
      {gpsReady
        ? 'Trasladar los lotes a mi ubicación'
        : 'Trasladar los lotes (necesita el GPS)'}
    </button>
  );
}
