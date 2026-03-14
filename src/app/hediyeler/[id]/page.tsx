import { gifts } from "../../../data/gifts";
import { notFound } from "next/navigation";
import Link from "next/link";

export function generateStaticParams() {
  return gifts.map((gift) => ({ id: gift.id }));
}

interface Props {
  params: Promise<{ id: string }>;
}

export default async function GiftDetailPage({ params }: Props) {
  const { id } = await params;
  const gift = gifts.find((g) => g.id === id);

  if (!gift) notFound();

  return (
    <div className="flex flex-col h-[calc(100dvh-3.5rem)] px-3 sm:px-5 py-3 sm:py-4 gap-3">
      {/* Üst bar: geri butonu + başlık */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <Link
          href="/hediyeler"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm px-3 py-1.5 rounded-full transition-opacity hover:opacity-70 flex-shrink-0"
          style={{
            background: "rgba(233,30,140,0.08)",
            color: "var(--accent)",
            border: "1px solid rgba(233,30,140,0.2)",
          }}
        >
          ← Hediyelerim
        </Link>

        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xl sm:text-2xl flex-shrink-0">{gift.emoji}</span>
          <div className="min-w-0">
            <h1
              className="font-bold text-sm sm:text-base truncate leading-tight"
              style={{ color: "var(--text-main)" }}
            >
              {gift.title}
            </h1>
            <p
              className="text-xs opacity-60 truncate"
              style={{ color: "var(--text-main)" }}
            >
              {new Date(gift.date).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>

      {/*
        Hediye içeriği — tam HTML belgeleri için iframe kullanıyoruz.
        - Script'ler çalışır (allow-scripts)
        - body stilleri üst sayfayı etkilemez
        - Scroll / tıklama etkileşimleri iframe içinde bağımsız çalışır
      */}
      <iframe
        srcDoc={gift.content}
        title={gift.title}
        sandbox="allow-scripts"
        className="w-full flex-1 rounded-2xl"
        style={{
          border: "1px solid rgba(233,30,140,0.15)",
          boxShadow: "0 4px 30px rgba(233,30,140,0.1)",
          minHeight: 0,
        }}
      />
    </div>
  );
}
