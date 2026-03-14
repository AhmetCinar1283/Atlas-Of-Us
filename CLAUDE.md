# Tatlıcıma Özel — Proje Notları

Kız arkadaşa özel, harita tabanlı anı/fotoğraf albümü uygulaması. Next.js + Firebase + Capacitor (mobil).

## Teknoloji Yığını

- **Framework:** Next.js 15 (App Router) — `output: 'export'` (statik build, Capacitor için)
- **UI:** Tailwind CSS v4 + Framer Motion animasyonları
- **Harita:** react-leaflet v5 + OpenStreetMap (CartoDB Voyager tile'ları)
- **Cluster:** use-supercluster (haritada fotoğraf kümeleme)
- **Backend:** Firebase (Firestore + Storage + Functions — europe-west3)
- **Mobil:** Capacitor (Android)

## Renk Paleti (CSS variables — globals.css)

| Değişken          | Değer                           | Kullanım                    |
|-------------------|---------------------------------|-----------------------------|
| `--bg-start`      | `#fff5f7`                       | Sayfa arka planı başlangıç  |
| `--bg-mid`        | `#fce4ec`                       | Arka plan ortası             |
| `--bg-end`        | `#f3e5f5`                       | Arka plan sonu               |
| `--text-main`     | `#5c2d4a`                       | Ana metin rengi              |
| `--accent`        | `#e91e8c`                       | Vurgu (pembe)                |
| `--accent-light`  | `#f48fb1`                       | Açık pembe                   |
| `--card-bg`       | `rgba(255,255,255,0.75)`        | Kart arka planı              |
| `--sidebar-bg`    | `rgba(255,240,245,0.95)`        | Sidebar arka planı           |
| `--header-bg`     | `rgba(255,245,247,0.92)`        | Header arka planı            |

`ThemeProvider` aynı değerleri React context olarak da sunar (`useTheme()` hook'u).

## Veri Tipi

```ts
// src/types/memory.ts
type PhotoMemory = {
  id: string;
  lat: number | null;    // null → konumsuz anı
  lng: number | null;
  thumbnailUrl: string;
  imageUrl: string;
  date: Timestamp;       // Firebase Firestore Timestamp
  title?: string;
  note?: string;
};
```

## Sayfa Yapısı

| Route          | Dosya                          | Açıklama                          |
|----------------|--------------------------------|-----------------------------------|
| `/`            | `src/app/page.tsx`             | Ana sayfa — MeetCounter bileşeni  |
| `/haritalar`   | `src/app/haritalar/page.tsx`   | Tam sayfa anı haritası            |
| `/hediyeler`   | `src/app/hediyeler/page.tsx`   | Hediyeler listesi                 |

## Layout Özeti

`layout.tsx` sabit bir **Header** (3.5rem yüksek) ve **Sidebar** içerir:
- Mobile: alt tab bar (4rem yüksek), `pb-16`
- Desktop: sol sidebar (15rem genişlik), `md:ml-60`

`<main>` sınıfları: `min-h-screen pt-14 pb-16 md:pb-0 md:ml-60`

Harita sayfası için gerekli yükseklik hesabı:
```
Mobile:  calc(100dvh - 3.5rem - 4rem)
Desktop: calc(100dvh - 3.5rem)
```

## Harita Sayfası (`/haritalar`) Bileşen Mimarisi

```
HaritalarPage (server component)
└── MapComponent (dynamic import, ssr: false)
    ├── MapContainer (react-leaflet)
    │   ├── TileLayer (CartoDB Voyager — OpenStreetMap tabanlı)
    │   └── ClusterLayer
    │       ├── useSupercluster → cluster marker'ları (sayılı, pembe daire)
    │       └── photo marker'lar (daire thumbnail)
    ├── "Birlikte X Gün 💕" badge (sol üst, floating)
    ├── Attribution pill (sol alt)
    ├── "Konumsuz Anılar" butonu (sağ alt, floating)
    ├── PhotoDetailModal (AnimatePresence → framer-motion bottom sheet)
    └── LocationlessDrawer (AnimatePresence → framer-motion sağ çekmece)
```

### Bileşen Dosyaları

| Dosya                                         | İş                                                  |
|-----------------------------------------------|-----------------------------------------------------|
| `src/components/map/MapComponent.tsx`         | Ana harita wrapper + cluster/marker mantığı         |
| `src/components/map/PhotoDetailModal.tsx`     | Bottom sheet modal — fotoğraf detay                 |
| `src/components/map/LocationlessDrawer.tsx`   | Sağdan kayan çekmece — konumsuz anılar listesi      |

### Mock Veri

`src/data/mockMemories.ts` — 12 konumlu (Türkiye geneli) + 4 konumsuz anı.
Gerçek Firestore verisiyle değiştirmek için `HaritalarPage`'e Firestore query ekle.

## Firebase + Dexie Veri Katmanı

### Paketler
- `dexie@4` + `dexie-react-hooks@4` — IndexedDB yerel önbellekleme
- `exifr@7` — fotoğraftan GPS + tarih okuma
- `use-supercluster` — harita cluster'lama

### Dosya Yapısı

| Dosya | İş |
|---|---|
| `src/lib/db.ts` | Dexie şeması (`PhotoRecord`, `MetaRecord`), `getLastSyncMs` / `setLastSyncMs` |
| `src/lib/sync.ts` | `syncFromFirestore()` — artımlı delta sync |
| `src/lib/upload.ts` | EXIF okuma → Storage yükleme → Firestore kayıt → Dexie write |
| `src/hooks/useMemories.ts` | `useMemories(filter)` + `useAvailableYears()` — liveQuery tabanlı |
| `src/hooks/useSync.ts` | `useSync()` — sync durumu state yönetimi, auto-sync on mount |
| `src/components/map/YearFilter.tsx` | Yıl filtresi pill bar |
| `src/components/map/UploadZone.tsx` | Drag & drop yükleme modalı |

### Firestore `photos` koleksiyonu şeması
```
{
  url: string,
  thumbnailUrl: string,
  lat: number | null,
  lng: number | null,
  date: Timestamp,       // EXIF çekim tarihi
  uploadedAt: Timestamp, // serverTimestamp (sync için)
  note: string,
  title: string,
  year: number,          // indeks için
}
```

### Sync mantığı (artımlı / delta)
1. `getLastSyncMs()` → Dexie `meta` tablosundan son sync zamanı
2. Firestore'dan `uploadedAt > lastSyncTs` sorgula, `orderBy uploadedAt asc`
3. Sonuçları `db.photos.bulkPut(records)` ile Dexie'ye yaz
4. `setLastSyncMs(maxUploadedAt)` ile son sync zamanını güncelle
5. Harita ve filtreler Dexie `liveQuery` ile anlık güncellenir

### YearFilter seçenekleri
- **"all"** — Tüm zamanlar
- **"last5"** — Son 5 yıl (`year >= currentYear - 4`)
- **"last10"** — Son 10 yıl (`year >= currentYear - 9`)
- **number** — Belirli yıl (Dexie'deki mevcut yıllardan dinamik)

### Upload akışı
1. Drag & drop veya file input ile dosya seç
2. `exifr.parse()` ile GPS + çekim tarihi oku
3. Orijinali `photos/original/{uuid}` yoluna Storage'a yükle
4. Canvas ile 200×200 thumbnail oluştur, `photos/thumbs/{uuid}` yoluna yükle
5. `setDoc(doc(db, 'photos', uuid), ...)` ile Firestore'a kaydet (aynı ID)
6. `db.photos.put(...)` ile Dexie'ye de yaz → haritada anında görünür

## Sidebar (Açılır/Kapanır)

- **`SidebarContext.tsx`** — `{ open, toggle }` context'i; tercih `localStorage`'a kaydedilir
- **`MainLayout.tsx`** — Client wrapper: `SidebarProvider` + `FloatingHearts` + `Sidebar` + `Header` + `<main>`
- `layout.tsx` artık sadece `<ThemeProvider><MainLayout>` içerir (server component kalır)
- Sidebar **açık**: `width: 15rem`, tam etiket+emoji
- Sidebar **kapalı**: `width: 3.5rem`, sadece emoji ikonlar (no content bleed)
- `<main>` ve `<header>` dinamik `ml-60` / `ml-14` ile sidebar genişliğini takip eder (300ms CSS transition)
- Mobil alt tab bar değişmez (sidebar sadece desktop md+ için)

## Z-Index Hiyerarşisi

| Katman | Z-Index |
|---|---|
| Leaflet tile | 200 |
| Leaflet overlay | 400 |
| Leaflet marker | 600 |
| Leaflet popup | 700 |
| **YearFilter** | **800** |
| MapComponent badges/buttons | 1000 |
| **Modal backdrop** (Drawer, Detail) | **1400** |
| **Modal panel** (Drawer, Detail) | **1500** |
| **UploadZone backdrop** | **1900** |
| **UploadZone panel** | **2000** |

## YearFilter — Yeni Tip ve Mantık

```typescript
export type YearFilter =
  | { mode: "all" }
  | { mode: "year"; year: number }
  | { mode: "range5" | "range10"; from: number; to: number };
```

UI: İki satır
- Satır 1: `[Tümü] [Yıl] [5 Yıl] [10 Yıl]` mod seçici
- Satır 2: Seçilen moda göre scroll edilebilir değer pilleri
  - **Yıl**: Dexie'deki her yıl için pill (2025, 2024, ...)
  - **5 Yıl**: `Math.floor(year / 5) * 5` ile gruplar → "2025–2030", "2020–2025" ...
  - **10 Yıl**: `Math.floor(year / 10) * 10` ile gruplar → "2020–2030", "2010–2020" ...

## Mobil Swipe Gesture'lar

- **PhotoDetailModal**: `drag="y"` + `onDragEnd` — mesafe (>100px) VEYA hız (>500px/s) ile kapat
- **LocationlessDrawer**: `drag="x"` + `onDragEnd` — sağa sürükle (>80px veya >400px/s hız) ile kapat; `touchAction: "pan-y"` iç listeyi bozmaz

## Fotoğraf Sıkıştırma (upload.ts)

1. `compressImage(file, 720, 0.82)` — en uzun kenarı 720px'e indirir, oran korunur, JPEG 0.82 kalite (~80-200 KB)
2. `generateThumbnail(file, 200)` — 200×200 kare cover crop, JPEG 0.75 kalite (~10-30 KB)
3. Sıkıştırma başarısız olursa fallback olarak orijinal kullanılır

## Önemli Notlar

- **SSR:** Leaflet `window`'a eriştiği için `MapComponent` her zaman `dynamic(..., { ssr: false })` ile import edilmeli.
- **Tile:** CartoDB Voyager kullanılıyor (API key gerektirmez, OSM tabanlı).
- **Timestamp:** `PhotoMemory.date` alanı `firebase/firestore` Timestamp tipinde; `ts.toDate()` ile JS Date'e çevrilir.
- **Capacitor:** `output: 'export'` statik build için zorunlu. Server component'lerde `use client` olmadan Firebase çağrısı yapma.
- **Tarih:** Tanışma tarihi `src/config.ts` içinde `MEET_DATE` sabitiyle tanımlı.
