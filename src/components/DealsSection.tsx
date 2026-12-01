import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Zap } from "lucide-react";
import { Product } from "../types/product";
import { formatINR } from "../utils/format";

interface DealsSectionProps {
  deals: Product[];
  onOpenDetail: (product: Product) => void;
}

function getDemoDealEndTime(): number {
  try {
    const existing = window.sessionStorage.getItem("voltix_deal_end");
    if (existing) {
      const parsed = Number(existing);
      if (parsed > Date.now()) return parsed;
    }
    const target = Date.now() + 14 * 60 * 60 * 1000 + 36 * 60 * 1000;
    window.sessionStorage.setItem("voltix_deal_end", String(target));
    return target;
  } catch {
    return Date.now() + 14 * 60 * 60 * 1000;
  }
}

const DEAL_END = getDemoDealEndTime();

export const DealsSection: React.FC<DealsSectionProps> = ({ deals, onOpenDetail }) => {
  const [remaining, setRemaining] = useState(() => Math.max(0, DEAL_END - Date.now()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining(Math.max(0, DEAL_END - Date.now()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const hours = String(Math.floor(remaining / (1000 * 60 * 60))).padStart(2, "0");
  const mins = String(Math.floor((remaining / (1000 * 60)) % 60)).padStart(2, "0");
  const secs = String(Math.floor((remaining / 1000) % 60)).padStart(2, "0");

  return (
    <section id="deals" className="border-t border-zinc-900 bg-[#0d0d0f] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#ff4d2e]">
              <Zap className="h-3.5 w-3.5" />
              <span>Limited Time · Demo Sale</span>
            </div>
            <h2 className="mt-1 text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
              Today&apos;s deals
            </h2>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-zinc-800 bg-[#141416] px-4 py-2 text-xs font-semibold text-zinc-300">
            <Clock className="h-4 w-4 text-[#ff4d2e]" />
            <span>Demo ends in</span>
            <span className="font-mono text-sm font-bold text-white">
              {hours}:{mins}:{secs}
            </span>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {deals.map((deal, idx) => (
            <motion.div
              key={deal.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.3, delay: idx * 0.06 }}
              onClick={() => onOpenDetail(deal)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onOpenDetail(deal);
                }
              }}
              className="group flex cursor-pointer items-center gap-4 rounded-2xl border border-zinc-800 bg-[#141416] p-3.5 transition-all hover:border-[#ff4d2e]/60 hover:bg-[#18181b]"
            >
              <img
                src={deal.images[0]}
                alt={deal.name}
                loading="lazy"
                className="h-20 w-20 shrink-0 rounded-xl bg-zinc-900 object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="min-w-0 flex-1">
                <span className="inline-block rounded-full bg-[#ff4d2e]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#ff4d2e]">
                  {deal.discount}% off
                </span>
                <h3 className="mt-1.5 truncate text-sm font-bold text-white group-hover:text-[#ff4d2e]">
                  {deal.name}
                </h3>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-sm font-extrabold text-white">
                    {formatINR(deal.price)}
                  </span>
                  <span className="text-xs text-zinc-500 line-through">
                    {formatINR(deal.originalPrice)}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
