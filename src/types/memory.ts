import { Timestamp } from "firebase/firestore";
export type PhotoMemory = {
  id: string;
  lat: number | null;
  lng: number | null;
  thumbnailUrl: string;
  imageUrl: string;
  date: Timestamp; // TimeStamp format
  title?: string;
  note?: string;
};
