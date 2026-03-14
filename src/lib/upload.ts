/**
 * Fotoğraf yükleme servisi.
 *
 * Akış:
 *   1. exifr ile dosyadan GPS (lat/lng) ve çekim tarihi (DateTime) oku.
 *   2. Canvas ile orijinali 720px'e sıkıştır (ana resim için).
 *   3. Canvas ile 200×200 kare thumbnail oluştur.
 *   4. Her ikisini Firebase Storage'a yükle.
 *   5. Firestore `photos` koleksiyonuna metadata kaydet.
 *   6. Dexie'ye de hemen yaz (anında haritada görünsün).
 *
 * Neden 720px?
 *   Mobil ekranlar için yeterli (~80-200 KB) ve ayrıntı kaybı minimumdur.
 *   EXIF verisi canvas üzerinden korunmaz ama lat/lng zaten önceden okunur.
 */

import {
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";
import {
  doc,
  setDoc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { storage, db as firestoreDb } from "./firestore";
import { db, type PhotoRecord } from "./db";

// ─── EXIF okuma ───────────────────────────────────────────────────────────────

interface ExifResult {
  lat: number | null;
  lng: number | null;
  date: number; // epoch ms
}

async function readExif(file: File): Promise<ExifResult> {
  try {
    // exifr dinamik import (SSR güvenli)
    const exifr = await import("exifr");
    const data = await exifr.default.parse(file, {
      pick: ["GPSLatitude", "GPSLongitude", "DateTimeOriginal", "CreateDate"],
    });
    if (!data) return { lat: null, lng: null, date: Date.now() };

    const lat =
      typeof data.latitude === "number" ? data.latitude : null;
    const lng =
      typeof data.longitude === "number" ? data.longitude : null;
    const rawDate = data.DateTimeOriginal ?? data.CreateDate;
    const date = rawDate instanceof Date
      ? rawDate.getTime()
      : typeof rawDate === "string"
        ? new Date(rawDate).getTime()
        : Date.now();

    return { lat, lng, date };
  } catch {
    return { lat: null, lng: null, date: Date.now() };
  }
}

// ─── Canvas yardımcısı: Image nesnesi yükle ───────────────────────────────────

function loadImage(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = objectUrl;
  });
}

// ─── Ana resim sıkıştırma (720px, oranı koru) ────────────────────────────────

async function compressImage(
  file: File,
  maxDimension = 720,
  quality = 0.82,
): Promise<Blob> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const { width, height } = img;

    // En uzun kenarı maxDimension'a ölçekle, oran koru
    let newW = width;
    let newH = height;
    if (width > maxDimension || height > maxDimension) {
      if (width >= height) {
        newW = maxDimension;
        newH = Math.round((height / width) * maxDimension);
      } else {
        newH = maxDimension;
        newW = Math.round((width / height) * maxDimension);
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = newW;
    canvas.height = newH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context not available");
    ctx.drawImage(img, 0, 0, newW, newH);

    return await new Promise<Blob>((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error("toBlob failed"))), "image/jpeg", quality),
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// ─── Thumbnail üretimi (200×200 kare, cover crop) ────────────────────────────

async function generateThumbnail(file: File, size = 200): Promise<Blob> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context not available");

    // Cover crop: oranı koruyarak kare içine al
    const ratio = Math.max(size / img.width, size / img.height);
    const w = img.width * ratio;
    const h = img.height * ratio;
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);

    return await new Promise<Blob>((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error("toBlob failed"))), "image/jpeg", 0.75),
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// ─── Yükleme durumu ───────────────────────────────────────────────────────────

export type UploadStatus = "idle" | "reading" | "uploading" | "saving" | "done" | "error";

export interface FileUploadState {
  file: File;
  status: UploadStatus;
  progress: number; // 0-100
  error?: string;
  previewUrl?: string; // object URL for preview (revoke when done)
}

// ─── Ana yükleme fonksiyonu ───────────────────────────────────────────────────

export async function uploadPhoto(
  file: File,
  opts: { note?: string; title?: string } = {},
  onStatus?: (s: UploadStatus) => void,
): Promise<string> {
  const report = (s: UploadStatus) => onStatus?.(s);
  const id = crypto.randomUUID();

  // 1. EXIF
  report("reading");
  const { lat, lng, date } = await readExif(file);

  // 2. Ana resmi 720px'e sıkıştır ve yükle
  report("uploading");
  let compressedBlob: Blob;
  try {
    compressedBlob = await compressImage(file, 720, 0.82);
  } catch {
    compressedBlob = file; // sıkıştırma başarısızsa orijinali kullan
  }
  const origRef = ref(storage, `photos/original/${id}`);
  await uploadBytes(origRef, compressedBlob, { contentType: "image/jpeg" });
  const url = await getDownloadURL(origRef);

  // 3. Thumbnail (200×200 kare)
  let thumbnailUrl = url;
  try {
    const thumbBlob = await generateThumbnail(file, 200);
    const thumbRef = ref(storage, `photos/thumbs/${id}`);
    await uploadBytes(thumbRef, thumbBlob, { contentType: "image/jpeg" });
    thumbnailUrl = await getDownloadURL(thumbRef);
  } catch {
    // thumbnail başarısız olursa ana URL kullan
  }

  // 4. Firestore kayıt (ID'yi kendimiz belirliyoruz — Dexie ile senkron)
  report("saving");
  const year = new Date(date).getFullYear();
  const firestorePayload = {
    url,
    thumbnailUrl,
    lat,
    lng,
    date: Timestamp.fromMillis(date),
    uploadedAt: serverTimestamp(),
    note: opts.note ?? "",
    title: opts.title || file.name.replace(/\.[^.]+$/, ""),
    year,
  };
  await setDoc(doc(firestoreDb, "photos", id), firestorePayload);

  // 5. Dexie'ye hemen yaz (anında haritada görünmesi için)
  const localRecord: PhotoRecord = {
    id,
    url,
    thumbnailUrl,
    lat,
    lng,
    date,
    uploadedAt: Date.now(),
    note: opts.note ?? "",
    title: opts.title || file.name.replace(/\.[^.]+$/, ""),
    year,
  };
  await db.photos.put(localRecord);

  report("done");
  return id;
}
