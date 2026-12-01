import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Play, Zap, Star } from "lucide-react";
import { Product } from "../types/product";
import { formatINR } from "../utils/format";

interface HeroProps {
  featuredProduct?: Product;
  onShopFeatured: () => void;
}

export const Hero: React.FC<HeroProps> = ({ featuredProduct, onShopFeatured }) => {
  const prefersReduced = useReducedMotion();
  const priceLabel = featuredProduct ? formatINR(featuredProduct.price) : "₹5,499";

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#0a0a0b] py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Copy */}
        <div className="lg:col-span-6">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#ff4d2e]"
          >
            <span className="h-px w-5 bg-[#ff4d2e]" />
            <span>NEW VOLTIX SERIES</span>
          </motion.div>

          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 text-4xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            FEEL EVERY
            <br />
            BEAT <span className="text-[#ff4d2e]">HIT</span>
            <br />
            <span className="text-[#ff4d2e]">HARDER.</span>
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.22 }}
            className="mt-5 max-w-md text-sm leading-relaxed text-zinc-400 sm:text-base"
          >
            Studio-tuned audio, flagship 5G phones, and precision laptops built into frames
            engineered for every session.
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.32 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              onClick={onShopFeatured}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#ff4d2e] px-6 text-xs font-bold tracking-wide text-white transition-all hover:bg-[#ff6247] hover:shadow-lg hover:shadow-[#ff4d2e]/25 active:scale-95 sm:text-sm"
            >
              Shop Featured — {priceLabel}
            </button>

            <a
              href="#studio-feature"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-zinc-800 bg-[#141416] px-5 text-xs font-semibold text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white sm:text-sm"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-zinc-950">
                <Play className="h-2.5 w-2.5 fill-current" />
              </span>
              Watch the film
            </a>
          </motion.div>

          {/* 3-Stat Row */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.42 }}
            className="mt-9 flex flex-wrap items-center gap-8 border-t border-zinc-900 pt-6"
          >
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                BATTERY
              </span>
              <span className="mt-0.5 block text-xl font-black text-white">45h</span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                LATENCY
              </span>
              <span className="mt-0.5 block text-xl font-black text-white">3ms</span>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                RATING
              </span>
              <span className="mt-0.5 inline-flex items-center gap-1 text-xl font-black text-white">
                4.8 <Star className="h-4 w-4 fill-[#ff4d2e] text-[#ff4d2e]" />
              </span>
            </div>
          </motion.div>
        </div>

        {/* Right Featured Visual */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex items-center justify-center lg:col-span-6"
        >
          {/* Warm Coral Radial Glow */}
          <div
            className="pointer-events-none absolute h-80 w-80 rounded-full blur-3xl sm:h-[420px] sm:w-[420px]"
            style={{
              background:
                "radial-gradient(circle, rgba(255,77,46,0.28) 0%, rgba(255,77,46,0.06) 55%, transparent 75%)",
            }}
            aria-hidden="true"
          />

          <div className="relative w-full max-w-md">
            <div className="overflow-hidden rounded-3xl border border-zinc-800/80 bg-[#141416] shadow-2xl shadow-black/60">
              <img
                src={featuredProduct?.images[0] || "/assets/studiobeat-headphones.jpg"}
                alt={featuredProduct?.name || "VOLTIX Featured Audio"}
                className="aspect-square w-full object-cover"
              />
            </div>

            {/* Floating Spec Badge */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.45 }}
              className="absolute -bottom-4 left-4 flex items-center gap-3 rounded-2xl border border-zinc-800 bg-[#141416]/95 px-4 py-3 shadow-xl backdrop-blur sm:left-6"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ff4d2e] text-white">
                <Zap className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Fast charge</p>
                <p className="text-[11px] text-zinc-400">10 mins = 5 hours of play</p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
