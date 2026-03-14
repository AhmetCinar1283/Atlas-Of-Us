import { gifts } from "../../data/gifts";
import GiftCard from "../../components/GiftCard";

export default function HediyelerPage() {
  return (
    <div className="px-3 sm:px-6 py-6 sm:py-8 max-w-2xl mx-auto">
      <div className="text-center mb-7 sm:mb-10">
        <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">🎁</div>
        <h1
          className="text-xl sm:text-2xl font-bold mb-1.5"
          style={{ color: "var(--text-main)" }}
        >
          Hediyelerim
        </h1>
        <p
          className="text-xs sm:text-sm opacity-70"
          style={{ color: "var(--text-main)" }}
        >
          Sana hazırladığım sürprizler burada seni bekliyor 💕
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {gifts.map((gift) => (
          <GiftCard key={gift.id} gift={gift} />
        ))}
      </div>
    </div>
  );
}
