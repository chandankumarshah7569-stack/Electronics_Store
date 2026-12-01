import React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Category } from "../types/product";

interface PromoBannersProps {
  onExploreCategory: (category: Category) => void;
}

const BANNERS: Array<{
  title: string;
  subtitle: string;
  cta: string;
  category: Category;
  image: string;
}> = [
  {
    title: "Upgrade your workspace",
    subtitle: "Slim ultrabooks, 4K USB-C monitors, and wireless mechanical keyboards.",
    cta: "Explore computers",
    category: "Computers",
    image: "/assets/ascend-slim-14.jpg",
  },
  {
    title: "Sound without limits",
    subtitle: "Active noise-cancelling headphones and pocket-sized ANC earbuds.",
    cta: "Explore audio",
    category: "Audio",
    image: "/assets/studiobeat-headphones.jpg",
  },
  {
    title: "Capture every moment",
    subtitle: "Mirrorless bodies and precision optics stabilized for 4K creators.",
    cta: "Explore cameras",
    category: "Cameras",
    image: "/assets/lumina-camera.jpg",
  },
];

export const PromoBanners: React.FC<PromoBannersProps> = ({ onExploreCategory }) => {
  return (
    <section className="border-t border-slate-800/80 bg-[#070b14] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {BANNERS.map((banner, idx) => (
            <motion.div
              key={banner.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-xl border border-slate-800 bg-[#0d1526] p-6"
            >
              <img
                src={banner.image}
                alt={banner.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-[#070b14]/75 to-transparent" />
              <div className="relative z-10">
                <h3 className="text-lg font-extrabold text-white">{banner.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {banner.subtitle}
                </p>
                <button
                  type="button"
                  onClick={() => onExploreCategory(banner.category)}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 transition-colors hover:text-cyan-300"
                >
                  {banner.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
