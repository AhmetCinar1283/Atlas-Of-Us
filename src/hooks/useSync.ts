"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { syncFromFirestore, type SyncResult } from "@/lib/sync";

export interface SyncState {
  syncing: boolean;
  lastSync: Date | null;
  lastCount: number;    // son senkronizasyonda eklenen kayıt sayısı
  error: string | null;
  sync: () => Promise<void>;
}

export function useSync(): SyncState {
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [lastCount, setLastCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Paralel sync isteklerini önlemek için ref
  const inProgress = useRef(false);

  const sync = useCallback(async () => {
    if (inProgress.current) return;
    inProgress.current = true;
    setSyncing(true);
    setError(null);

    try {
      const result: SyncResult = await syncFromFirestore();
      setLastCount(result.count);
      setLastSync(result.lastSyncAt);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Senkronizasyon başarısız");
    } finally {
      setSyncing(false);
      inProgress.current = false;
    }
  }, []);

  // Sayfa açılışında otomatik sync
  useEffect(() => {
    sync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { syncing, lastSync, lastCount, error, sync };
}
