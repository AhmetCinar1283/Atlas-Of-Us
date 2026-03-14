/**
 * Firestore → Dexie senkronizasyon servisi.
 *
 * Mantık:
 *   1. Dexie'deki son `uploadedAt` değerini oku.
 *   2. Firestore'dan sadece bu tarihten SONRA yüklenmiş kayıtları çek.
 *   3. Yeni kayıtları Dexie'ye bulkPut ile kaydet.
 *   4. Son sync zamanını güncelle.
 *
 * Bu sayede her senkronizasyonda tüm koleksiyon çekilmez;
 * sadece delta (artımlı) veri çekilir. Firestore okuma kotası korunur.
 */

import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import { db as firestoreDb } from "./firestore";
import { db, getLastSyncMs, setLastSyncMs, type PhotoRecord } from "./db";

export interface SyncResult {
  count: number;       // eklenen/güncellenen kayıt sayısı
  lastSyncAt: Date;    // yeni sync zamanı
}

export async function syncFromFirestore(): Promise<SyncResult> {
  const lastSyncMs = await getLastSyncMs();
  const lastSyncTs = Timestamp.fromMillis(lastSyncMs);

  // Sadece lastSyncTs'den sonra uploadedAt olanları çek, uploadedAt'e göre sırala
  const q = query(
    collection(firestoreDb, "photos"),
    where("uploadedAt", ">", lastSyncTs),
    orderBy("uploadedAt", "asc"),
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return { count: 0, lastSyncAt: new Date(lastSyncMs || Date.now()) };
  }

  const records: PhotoRecord[] = snapshot.docs.map((doc) => {
    const d = doc.data();

    const uploadedAt =
      d.uploadedAt instanceof Timestamp
        ? d.uploadedAt.toMillis()
        : Date.now();

    const date =
      d.date instanceof Timestamp
        ? d.date.toMillis()
        : typeof d.date === "string"
          ? new Date(d.date).getTime()
          : Date.now();

    const year = new Date(date).getFullYear();

    return {
      id: doc.id,
      url: d.url ?? "",
      thumbnailUrl: d.thumbnailUrl ?? d.url ?? "",
      lat: d.lat ?? null,
      lng: d.lng ?? null,
      date,
      uploadedAt,
      note: d.note ?? "",
      title: d.title ?? "",
      year,
    };
  });

  // Dexie'ye toplu kayıt (bulkPut: var olanı günceller, yoksa ekler)
  await db.photos.bulkPut(records);

  // Gelen kayıtların en büyük uploadedAt değerini son sync zamanı yap
  const maxUploadedAt = Math.max(...records.map((r) => r.uploadedAt));
  await setLastSyncMs(maxUploadedAt);

  return { count: records.length, lastSyncAt: new Date(maxUploadedAt) };
}
