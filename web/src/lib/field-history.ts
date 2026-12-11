const TIMEOUT_MS = 60_000;

export type HistoryRecord = {
  id: string;
  pest: string;
  count: number;
  observation: string | null;
  recordedAt: string;
  hasPhoto: boolean;
};

// Pide a la API las cargas del lote
export async function fetchFieldHistory(
  fieldId: number,
): Promise<HistoryRecord[]> {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/fields/${fieldId}/monitoring-records`,
    { signal: AbortSignal.timeout(TIMEOUT_MS) },
  );
  if (!response.ok) {
    throw new Error(`Field history request failed: ${response.status}`);
  }
  return response.json();
}
