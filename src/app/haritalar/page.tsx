"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useMemories, useAvailableYears, type YearFilter } from "@/hooks/useMemories";
import { useSync } from "@/hooks/useSync";
import YearFilterBar from "@/components/map/YearFilter";
import UploadZone from "@/components/map/UploadZone";

const MapComponent = dynamic(() => import("@/components/map/MapComponent"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <span className="text-4xl animate-pulse">🗺️</span>
        <p className="text-sm font-medium" style={{ color: "var(--accent)" }}>
          Harita yükleniyor...
        </p>
      </div>
    </div>
  ),
});

export default function HaritalarPage() {
  const [filter, setFilter] = useState<YearFilter>({ mode: "all" });
  const [uploadOpen, setUploadOpen] = useState(false);

  const memories = useMemories(filter);
  const availableYears = useAvailableYears();
  const { sync, syncing, lastSync, error: syncError } = useSync();

  return (
    <div className="h-[calc(100dvh-3.5rem-4rem)] md:h-[calc(100dvh-3.5rem)] w-full overflow-hidden relative">
      <MapComponent
        memories={memories}
        syncing={syncing}
        lastSync={lastSync}
        syncError={syncError}
        onSyncClick={sync}
        onUploadClick={() => setUploadOpen(true)}
      />

      {/* Yıl filtresi — z-[800], modallerin (z-1400) altında */}
      <YearFilterBar
        filter={filter}
        onChange={setFilter}
        availableYears={availableYears}
      />

      <UploadZone
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={sync}
      />
    </div>
  );
}
