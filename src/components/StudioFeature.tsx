import React from "react";
import { motion } from "framer-motion";
import { Play, Cpu, Sliders, BatteryCharging, ArrowRight } from "lucide-react";

interface StudioFeatureProps {
  onFindGear: () => void;
  onPlayFilm: () => void;
}

const FEATURES = [
  {
    icon: Cpu,
    title: "Studio-tuned precision",
    desc: "Deep, controlled acoustics and flagship silicon calibrated across thousands of sessions.",
  },
  {
    icon: Sliders,
    title: "Adaptive performance",
    desc: "Intelligent sensors read your environment and adjust in real time, so you stay focused.",
  },
  {
    icon: BatteryCharging,
    title: "All-day battery",
    desc: "Full-week endurance on select audio and a 10-minute quick charge for hours of playback.",
  },
];

export const StudioFeature: React.FC<StudioFeatureProps> = ({
  onFindGear,
  onPlayFilm,
}) => {
  return (
    <section
      id="studio-feature"
      className="border-t border-zinc-900 bg-[#0a0a0b] py-16 sm:py-20"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Visual Card */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-[#141416] lg:col-span-6"
        >
          <img
            src="/assets/hero-circuit.jpg"
            alt="VOLTIX Engineering"
            loading="lazy"
            className="aspect-[4/3] w-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

          <button
            type="button"
            onClick={onPlayFilm}
            aria-label="Play VOLTIX product showcase"
            className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-zinc-950 shadow-2xl transition-transform hover:scale-110 active:scale-95"
          >
            <Play className="ml-0.5 h-6 w-6 fill-current" />
          </button>

          <div className="absolute bottom-5 left-6">
            <span className="text-xs font-black uppercase tracking-widest text-white">
              MADE FOR THE MOVE
            </span>
          </div>
        </motion.div>

        {/* Right Copy */}
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-6"
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ff4d2e]">
            ENGINEERED PER SECOND
          </span>

          <h2 className="mt-3 text-3xl font-black uppercase leading-[1.02] tracking-tight text-white sm:text-4xl">
            TUNED IN THE
            <br />
            STUDIO.
            <br />
            BUILT FOR THE
            <br />
            STREET.
          </h2>

          <div className="mt-7 space-y-5">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-[#141416] text-[#ff4d2e]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onFindGear}
            className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-[#ff4d2e] px-6 text-xs font-bold text-white transition-all hover:bg-[#ff6247] active:scale-95 sm:text-sm"
          >
            Find your gear
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
      </div>
    </section>
  );
};
