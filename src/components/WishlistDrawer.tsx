import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { Product } from "../types/product";
import { formatINR } from "../utils/format";

interface WishlistDrawerProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onMoveToCart: (product: Product) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  isOpen,
  products,
  onClose,
  onRemove,
  onMoveToCart,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Wishlist">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="relative z-10 flex h-full w-full flex-col border-l border-slate-800 bg-[#0d1526] shadow-2xl sm:max-w-md"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <h2 className="text-base font-bold text-white">Saved Items ({products.length})</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close wishlist"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#080d19] text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {products.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <Heart className="h-10 w-10 text-slate-600" />
                  <p className="mt-3 text-sm font-medium text-slate-300">No saved items yet</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Tap the heart icon on any product to save it for later.
                  </p>
                </div>
              ) : (
                products.map((p) => (
                  <div
                    key={p.id}
                    className="flex gap-3 rounded-xl border border-slate-800 bg-[#080d19] p-3"
                  >
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="h-18 w-18 shrink-0 rounded-lg bg-slate-900 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-medium text-slate-400">{p.brand}</span>
                      <h3 className="truncate text-sm font-bold text-slate-100">{p.name}</h3>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-sm font-extrabold text-white">
                          {formatINR(p.price)}
                        </span>
                        <span className="text-xs text-emerald-400">{p.discount}% off</span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onMoveToCart(p)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-cyan-400/50 bg-cyan-400/10 px-3 text-xs font-bold text-cyan-300 hover:bg-cyan-400/20"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          {p.variants.length > 0 ? "Select variant" : "Add to cart"}
                        </button>

                        <button
                          type="button"
                          onClick={() => onRemove(p.id)}
                          aria-label={`Remove ${p.name}`}
                          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
