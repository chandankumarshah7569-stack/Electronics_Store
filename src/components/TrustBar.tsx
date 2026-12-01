import React from "react";
import { Check } from "lucide-react";

const TICKER_ITEMS = [
  "FREE SHIPPING OVER ₹2,000",
  "2-YEAR WARRANTY",
  "NO-COST EMI AVAILABLE",
  "30-DAY RETURNS",
  "BUILT FOR EVERYDAY",
];

export const TrustBar: React.FC = () => {
  return (
    <section
      aria-label="Service highlights"
      className="bg-[#ff4d2e] text-zinc-950"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4 py-2.5 sm:justify-between sm:px-6 lg:px-8">
        {TICKER_ITEMS.map((label) => (
          <div
            key={label}
            className="flex shrink-0 items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider"
          >
            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
};
