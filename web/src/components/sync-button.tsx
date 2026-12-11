import { useEffect, useState } from 'react';
import { syncRecords } from '../lib/sync';

const RETRY_MS = 30_000;

export function SyncButton() {
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const sync = () => {
      if (document.visibilityState !== 'visible') return;
      syncRecords().catch(() => undefined);
    };

    sync();
    const timer = setInterval(sync, RETRY_MS);
    globalThis.addEventListener('online', sync);
    document.addEventListener('visibilitychange', sync);

    return () => {
      clearInterval(timer);
      globalThis.removeEventListener('online', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  const syncNow = async () => {
    setSyncing(true);
    await syncRecords(true).catch(() => undefined);
    setSyncing(false);
  };

  return (
    <button
      type="button"
      onClick={() => void syncNow()}
      disabled={syncing}
      style={{ minHeight: 44, fontSize: 16, width: '100%' }}
    >
      {syncing ? 'Sincronizando…' : 'Sincronizar'}
    </button>
  );
}
