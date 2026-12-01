import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Home, Grid, Zap, Heart, User, Info } from "lucide-react";

interface MobileMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (target: "home" | "categories" | "deals" | "wishlist" | "account" | "about") => void;
}

export const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const items = [
    { key: "home" as const, label: "Home", icon: Home },
    { key: "categories" as const, label: "Categories", icon: Grid },
    { key: "deals" as const, label: "Deals", icon: Zap },
    { key: "wishlist" as const, label: "Wishlist", icon: Heart },
    { key: "account" as const, label: "Account", icon: User },
    { key: "about" as const, label: "About", icon: Info },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end md:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.nav
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="relative z-10 flex h-full w-72 flex-col border-l border-slate-800 bg-[#0d1526] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <span className="text-lg font-extrabold text-white">
                VOLT<span className="text-cyan-400">IX</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#080d19] text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="mt-5 space-y-1.5">
              {items.map(({ key, label, icon: Icon }) => (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(key);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800/70 hover:text-cyan-400"
                  >
                    <Icon className="h-4 w-4 text-cyan-400" />
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </motion.nav>
        </div>
      )}
    </AnimatePresence>
  );
};
