import { gift1 } from "./AllGifts/gift1";
import { gift2 } from "./AllGifts/gift2";

export interface Gift {
  id: string;
  title: string;
  emoji: string;
  description: string;
  date: string;
  content: string; // HTML içerik — kendi HTML sayfalarını buraya yapıştırabilirsin
}

export const gifts: Gift[] = [
  {
    id: "hediye-1",
    title: "Aşkım Bu Hangi Resmimizzzzz",
    emoji: "🎁",
    description: "Senin için yazdığım ilk kod. Ahmet Çınar",
    date: "2025-01-14",
    content: gift1,
  },
  {
    id: "hediye-2",
    title: "Tatlıcımın kalpli hediyesi",
    emoji: "💌",
    description: "Horhorhorhorhor. Ada Koç",
    date: "2025-03-04",
    content: gift2,
  },
];
