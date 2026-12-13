type Props = {
  moved: boolean;
  gpsReady: boolean;
  onMove: () => void;
  onReset: () => void;
};

export function MoveFields({
  moved,
  gpsReady,
  onMove,
  onReset,
}: Readonly<Props>) {
  if (moved) {
    return (
      <div className="banner">
        <strong>Lotes trasladados a tu ubicación</strong>
        <button type="button" className="button" onClick={onReset}>
          Volver a los lotes originales
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      className="button"
      onClick={onMove}
      disabled={!gpsReady}
    >
      {gpsReady
        ? 'Trasladar los lotes a mi ubicación'
        : 'Trasladar los lotes (necesita el GPS)'}
    </button>
  );
}
