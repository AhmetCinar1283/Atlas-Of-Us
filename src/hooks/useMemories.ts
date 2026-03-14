"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { Timestamp } from "firebase/firestore";
import { db, type PhotoRecord } from "@/lib/db";
import type { PhotoMemory } from "@/types/memory";

// ─── Filtre tipi ──────────────────────────────────────────────────────────────

export type YearFilter =
  | { mode: "all" }
  | { mode: "year"; year: number }
  | { mode: "range5" | "range10"; from: number; to: number };

// ─── Dönüştürücü ─────────────────────────────────────────────────────────────

function toPhotoMemory(r: PhotoRecord): PhotoMemory {
  return {
    id: r.id,
    lat: r.lat,
    lng: r.lng,
    thumbnailUrl: r.thumbnailUrl,
    imageUrl: r.url,
    date: Timestamp.fromMillis(r.date),
    title: r.title || undefined,
    note: r.note || undefined,
  };
}

// ─── Hook: filtrelenmiş anılar (liveQuery) ────────────────────────────────────

export function useMemories(filter: YearFilter = { mode: "all" }): PhotoMemory[] {
  const records = useLiveQuery(() => {
    switch (filter.mode) {
      case "all":
        return db.photos.toArray();

      case "year":
        return db.photos.where("year").equals(filter.year).toArray();

      case "range5":
      case "range10":
        // between(lower, upper, includeLower, includeUpper)
        return db.photos
          .where("year")
          .between(filter.from, filter.to, true, true)
          .toArray();
    }
  }, [JSON.stringify(filter)]);

  return (records ?? []).map(toPhotoMemory);
}

// ─── Hook: veritabanındaki mevcut yıllar ──────────────────────────────────────

export function useAvailableYears(): number[] {
  const keys = useLiveQuery(
    () => db.photos.orderBy("year").uniqueKeys(),
    [],
  );
  return (keys ?? []) as number[];
}
