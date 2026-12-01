import React from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

const REVIEWS = [
  {
    quote:
      "The bass hits without muddying the vocals. I have replaced every pair of studio headphones I own with StudioBeat.",
    name: "Marcus T.",
    role: "Producer · Mumbai",
    initials: "MT",
  },
  {
    quote:
      "The ANC on my daily commute is unreal. Two stops of subway noise, gone. And the battery literally lasts all week.",
    name: "Ayesha K.",
    role: "Designer · Bengaluru",
    initials: "AK",
  },
  {
    quote:
      "Ascend Slim 14 and the AirTune buds fit seamlessly into my workflow. Crisp screen, zero lag, still going strong.",
    name: "Rohan M.",
    role: "Developer · Pune",
    initials: "RM",
  },
];

export const TestimonialsSection: React.FC = () => {
  return (
    <section className="border-t border-zinc-900 bg-[#0a0a0b] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
          HEARD IT. FELT IT.
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {REVIEWS.map((rev, idx) => (
            <motion.div
              key={rev.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              className="flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-[#141416] p-6"
            >
              <div>
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-[#ff4d2e] text-[#ff4d2e]"
                    />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-zinc-200">
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-zinc-800/80 pt-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-white">
                  {rev.initials}
                </span>
                <div>
                  <p className="text-xs font-bold text-white">{rev.name}</p>
                  <p className="text-[11px] text-zinc-500">{rev.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
