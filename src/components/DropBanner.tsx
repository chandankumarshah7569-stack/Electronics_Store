import React, { useState } from "react";
import { motion } from "framer-motion";

interface DropBannerProps {
  onSubscribe: (email: string) => void;
}

export const DropBanner: React.FC<DropBannerProps> = ({ onSubscribe }) => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onSubscribe(email.trim());
    setEmail("");
  };

  return (
    <section className="bg-[#0a0a0b] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col justify-between gap-6 rounded-3xl bg-[#ff4d2e] p-7 text-zinc-950 sm:p-10 lg:flex-row lg:items-center"
        >
          <div className="max-w-md">
            <h2 className="text-2xl font-black uppercase leading-tight tracking-tight sm:text-3xl">
              GET EARLY ACCESS
              <br />
              TO EVERY DROP
            </h2>
            <p className="mt-2 text-xs font-medium text-zinc-900/85 sm:text-sm">
              Be first to new releases, private sales, and studio sessions. One email a week, no
              noise.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row sm:items-center"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Email address for early access"
              className="h-11 flex-1 rounded-full border border-black/15 bg-black/10 px-5 text-sm font-medium text-zinc-950 placeholder-zinc-900/60 focus:border-zinc-950 focus:bg-white/20 focus:outline-none"
            />
            <button
              type="submit"
              className="h-11 shrink-0 rounded-full bg-zinc-950 px-6 text-xs font-bold text-white transition-transform hover:bg-zinc-900 active:scale-95 sm:text-sm"
            >
              Subscribe
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
};
