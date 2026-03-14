"use client";
import "leaflet/dist/leaflet.css";
import { useState, useEffect, useCallback } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import useSupercluster from "use-supercluster";
import L from "leaflet";
import { AnimatePresence } from "framer-motion";
import { MEET_DATE } from "@/config";
import type { PhotoMemory } from "@/types/memory";
import PhotoDetailModal from "./PhotoDetailModal";
import LocationlessDrawer from "./LocationlessDrawer";

// ─── Icon factories ───────────────────────────────────────────────────────────

function createClusterIcon(count: number): L.DivIcon {
  const size = count >= 50 ? 62 : count >= 10 ? 52 : 42;
  const fontSize = count >= 50 ? 16 : 13;
  return L.divIcon({
    html: `
      <div style="
        width:${size}px;height:${size}px;
        background:rgba(233,30,140,0.88);
        border:3px solid #fff;
        border-radius:50%;
        display:flex;align-items:center;justify-content:center;
        color:#fff;font-weight:700;font-size:${fontSize}px;
        box-shadow:0 3px 16px rgba(233,30,140,0.45);
        font-family:sans-serif;
      ">${count}</div>`,
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function createPhotoIcon(thumbnailUrl: string): L.DivIcon {
  return L.divIcon({
    html: `
      <div style="
        width:54px;height:54px;
        border:3px solid #fff;border-radius:50%;
        overflow:hidden;
        box-shadow:0 3px 14px rgba(0,0,0,0.28);
        background:#f3e5f5;
      ">
        <img src="${thumbnailUrl}"
          style="width:100%;height:100%;object-fit:cover;"
          loading="lazy" />
      </div>`,
    className: "",
    iconSize: [54, 54],
    iconAnchor: [27, 27],
  });
}

// ─── Cluster + Marker Layer ───────────────────────────────────────────────────

interface ClusterLayerProps {
  memories: PhotoMemory[];
  onSelect: (m: PhotoMemory) => void;
}

function ClusterLayer({ memories, onSelect }: ClusterLayerProps) {
  const map = useMap();
  const [viewport, setViewport] = useState({
    bounds: [-180, -85, 180, 85] as [number, number, number, number],
    zoom: 6,
  });

  const update = useCallback(() => {
    const b = map.getBounds();
    setViewport({
      bounds: [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()],
      zoom: map.getZoom(),
    });
  }, [map]);

  useMapEvents({ moveend: update, zoomend: update });
  useEffect(() => { update(); }, [update]);

  const points = memories
    .filter((m) => m.lat != null && m.lng != null)
    .map((m) => ({
      type: "Feature" as const,
      properties: { cluster: false as const, memory: m },
      geometry: {
        type: "Point" as const,
        coordinates: [m.lng!, m.lat!] as [number, number],
      },
    }));

  const { clusters, supercluster } = useSupercluster({
    points,
    bounds: viewport.bounds,
    zoom: viewport.zoom,
    options: { radius: 75, maxZoom: 18 },
  });

  return (
    <>
      {clusters.map((cluster) => {
        const [lng, lat] = cluster.geometry.coordinates;
        const props = cluster.properties as {
          cluster?: boolean;
          point_count?: number;
          memory?: PhotoMemory;
        };

        if (props.cluster) {
          const count = props.point_count ?? 0;
          return (
            <Marker
              key={`cluster-${cluster.id}`}
              position={[lat, lng]}
              icon={createClusterIcon(count)}
              eventHandlers={{
                click() {
                  const expansionZoom = Math.min(
                    supercluster!.getClusterExpansionZoom(cluster.id as number),
                    18,
                  );
                  map.flyTo([lat, lng], expansionZoom, { animate: true, duration: 0.5 });
                },
              }}
            />
          );
        }

        const memory = props.memory!;
        return (
          <Marker
            key={`memory-${memory.id}`}
            position={[lat, lng]}
            icon={createPhotoIcon(memory.thumbnailUrl)}
            eventHandlers={{ click() { onSelect(memory); } }}
          />
        );
      })}
    </>
  );
}

// ─── Days counter ─────────────────────────────────────────────────────────────

function daysSince(): number {
  return Math.floor((Date.now() - MEET_DATE.getTime()) / 86_400_000);
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface MapComponentProps {
  memories: PhotoMemory[];
  // Sync controls
  syncing?: boolean;
  lastSync?: Date | null;
  syncError?: string | null;
  onSyncClick?: () => void;
  // Upload
  onUploadClick?: () => void;
}

// ─── Main MapComponent ────────────────────────────────────────────────────────

export default function MapComponent({
  memories,
  syncing = false,
  lastSync = null,
  syncError = null,
  onSyncClick,
  onUploadClick,
}: MapComponentProps) {
  const [selected, setSelected] = useState<PhotoMemory | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const locationless = memories.filter((m) => m.lat == null || m.lng == null);

  // Sync durumu için kısa mesaj
  const syncLabel = syncing
    ? "Senkronize ediliyor..."
    : syncError
      ? "Hata oluştu"
      : lastSync
        ? `Son sync: ${lastSync.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}`
        : "Sync et";

  return (
    <div className="relative w-full h-full">
      {/* ── Leaflet Haritası ── */}
      <MapContainer
        center={[39.5, 35.5]}
        zoom={6}
        className="w-full h-full"
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap &copy; CARTO'
          subdomains="abcd"
          maxZoom={19}
        />
        <ClusterLayer memories={memories} onSelect={setSelected} />
      </MapContainer>

      {/* ── Sol üst: "Birlikte X Gün" badge ── */}
      <div
        className="absolute top-3 left-3 z-[1000] flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold select-none pointer-events-none"
        style={{
          background: "rgba(255,245,247,0.9)",
          backdropFilter: "blur(10px)",
          color: "var(--text-main)",
          border: "1px solid rgba(233,30,140,0.18)",
          boxShadow: "0 2px 12px rgba(233,30,140,0.12)",
        }}
      >
        <span style={{ color: "var(--accent)" }}>💕</span>
        <span>Birlikte {daysSince()} gün</span>
      </div>

      {/* ── Sağ üst: Upload + Sync butonları ── */}
      <div className="absolute top-3 right-3 z-[1000] flex items-center gap-2">
        {/* Upload butonu */}
        {onUploadClick && (
          <button
            onClick={onUploadClick}
            title="Fotoğraf Ekle"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-transform active:scale-95"
            style={{
              background: "var(--accent)",
              color: "#fff",
              boxShadow: "0 2px 12px rgba(233,30,140,0.4)",
            }}
          >
            <span>📤</span>
            <span className="hidden sm:inline">Ekle</span>
          </button>
        )}

        {/* Sync butonu */}
        {onSyncClick && (
          <button
            onClick={onSyncClick}
            disabled={syncing}
            title={syncLabel}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-transform active:scale-95 disabled:opacity-60"
            style={{
              background: "rgba(255,245,247,0.9)",
              backdropFilter: "blur(10px)",
              color: syncError ? "#ef4444" : "var(--text-main)",
              border: `1px solid ${syncError ? "rgba(239,68,68,0.3)" : "rgba(233,30,140,0.18)"}`,
              boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
            }}
          >
            <span
              className={syncing ? "animate-spin inline-block" : ""}
              style={{ display: "inline-block" }}
            >
              🔄
            </span>
            <span className="hidden sm:inline">{syncLabel}</span>
          </button>
        )}
      </div>

      {/* ── Attribution (sol alt) ── */}
      <div
        className="absolute bottom-2 left-2 z-[1000] text-[9px] px-2 py-0.5 rounded-full pointer-events-none select-none opacity-40"
        style={{ background: "rgba(255,255,255,0.7)", color: "var(--text-main)" }}
      >
        © OpenStreetMap · CARTO
      </div>

      {/* ── Sağ alt: Konumsuz Anılar butonu ── */}
      {locationless.length > 0 && (
        <button
          onClick={() => setDrawerOpen(true)}
          className="absolute bottom-4 right-4 z-[1000] flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-transform active:scale-95"
          style={{
            background: "rgba(255,245,247,0.92)",
            backdropFilter: "blur(10px)",
            color: "var(--text-main)",
            border: "1px solid rgba(233,30,140,0.18)",
            boxShadow: "0 3px 16px rgba(233,30,140,0.18)",
          }}
        >
          <span>📷</span>
          <span className="hidden sm:inline">Konumsuz Anılar</span>
          <span
            className="rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold text-white"
            style={{ background: "var(--accent)" }}
          >
            {locationless.length}
          </span>
        </button>
      )}

      {/* ── Photo Detail Modal (bottom sheet) ── */}
      <AnimatePresence>
        {selected && (
          <PhotoDetailModal
            key="detail-modal"
            memory={selected}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>

      {/* ── Locationless Drawer ── */}
      <AnimatePresence>
        {drawerOpen && (
          <LocationlessDrawer
            key="locationless-drawer"
            memories={locationless}
            onClose={() => setDrawerOpen(false)}
            onSelect={(m) => {
              setDrawerOpen(false);
              setSelected(m);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
