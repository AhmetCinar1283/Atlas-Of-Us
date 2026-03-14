import Dexie, { type Table } from "dexie";

// ─── Tablo şemaları ───────────────────────────────────────────────────────────

export interface PhotoRecord {
  id: string;           // Firestore document ID
  url: string;          // Firebase Storage tam URL
  thumbnailUrl: string; // Küçük thumbnail URL
  lat: number | null;
  lng: number | null;
  date: number;         // epoch ms (fotoğrafın EXIF tarihi)
  uploadedAt: number;   // epoch ms (Firestore serverTimestamp)
  note: string;
  title: string;
  year: number;         // new Date(date).getFullYear() — indeks için
}

export interface MetaRecord {
  key: string;
  value: number; // epoch ms
}

// ─── Dexie veritabanı ─────────────────────────────────────────────────────────

class TatliDB extends Dexie {
  photos!: Table<PhotoRecord>;
  meta!: Table<MetaRecord>;

  constructor() {
    super("tatlicima-db");
    this.version(1).stores({
      // photos: primary key 'id', indeksli alanlar
      photos: "id, uploadedAt, year, lat, lng",
      meta: "key",
    });
  }
}

// Singleton — Dexie constructor'ı sadece konfigürasyon yapar, DB'yi açmaz.
// İlk query'de açılır, bu nedenle SSR'da güvenli.
export const db = new TatliDB();

// ─── Yardımcı: son sync zamanı ────────────────────────────────────────────────

export const LAST_SYNC_KEY = "lastSyncAt";

export async function getLastSyncMs(): Promise<number> {
  const meta = await db.meta.get(LAST_SYNC_KEY);
  return meta?.value ?? 0;
}

export async function setLastSyncMs(ms: number): Promise<void> {
  await db.meta.put({ key: LAST_SYNC_KEY, value: ms });
}
