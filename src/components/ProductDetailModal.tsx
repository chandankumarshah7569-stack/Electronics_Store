import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Star,
  Heart,
  ShieldCheck,
  Truck,
  ShoppingBag,
  Zap,
  Minus,
  Plus,
} from "lucide-react";
import { Product, VariantOption } from "../types/product";
import { formatINR } from "../utils/format";

interface ProductDetailModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (
    product: Product,
    variantSummary: string,
    unitPrice: number,
    originalUnitPrice: number,
    qty: number
  ) => void;
  onBuyNow: (
    product: Product,
    variantSummary: string,
    unitPrice: number,
    originalUnitPrice: number,
    qty: number
  ) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}) => {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selected, setSelected] = useState<Record<string, VariantOption>>({});
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    setActiveImgIdx(0);
    setQty(1);
    const defaults: Record<string, VariantOption> = {};
    product.variants.forEach((group) => {
      if (group.options.length > 0) defaults[group.label] = group.options[0];
    });
    setSelected(defaults);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  if (!product) return null;

  const delta = Object.values(selected).reduce((sum, opt) => sum + (opt?.priceDelta || 0), 0);
  const unitPrice = product.price + delta;
  const originalUnitPrice = product.originalPrice + delta;
  const discount = Math.round(((originalUnitPrice - unitPrice) / originalUnitPrice) * 100);
  const variantSummary =
    Object.values(selected)
      .map((o) => o.name)
      .join(" · ") || "Standard";

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="relative z-10 max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-zinc-800 bg-[#141416] p-5 shadow-2xl sm:p-7"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-zinc-800 bg-[#0a0a0b] text-zinc-400 transition-colors hover:border-zinc-600 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {/* Gallery */}
            <div>
              <div className="aspect-square overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                <motion.img
                  key={product.images[activeImgIdx]}
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  src={product.images[activeImgIdx]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>

              {product.images.length > 1 && (
                <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                  {product.images.map((img, idx) => (
                    <button
                      key={img + idx}
                      type="button"
                      onClick={() => setActiveImgIdx(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                        idx === activeImgIdx
                          ? "border-cyan-400"
                          : "border-slate-800 opacity-65 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  {product.brand}
                </span>
                <span className="text-xs text-slate-500">·</span>
                <span className="text-xs text-slate-400">{product.category}</span>
              </div>

              <h2 id="detail-title" className="mt-1.5 text-xl font-extrabold text-white sm:text-2xl">
                {product.name}
              </h2>

              <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-200">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewCount.toLocaleString("en-IN")} verified reviews)</span>
              </div>

              <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl font-extrabold text-white">
                  {formatINR(unitPrice)}
                </span>
                <span className="text-sm text-slate-500 line-through">
                  {formatINR(originalUnitPrice)}
                </span>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-400">
                  {discount}% off
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-300">{product.description}</p>

              {/* Variants */}
              {product.variants.length > 0 && (
                <div className="mt-5 space-y-4">
                  {product.variants.map((group) => (
                    <div key={group.label}>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                        {group.label}:{" "}
                        <span className="text-slate-200">{selected[group.label]?.name}</span>
                      </span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {group.options.map((opt) => {
                          const isSelected = selected[group.label]?.name === opt.name;
                          return (
                            <button
                              key={opt.name}
                              type="button"
                              onClick={() =>
                                setSelected((prev) => ({ ...prev, [group.label]: opt }))
                              }
                              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                                isSelected
                                  ? "border-cyan-400 bg-cyan-400/15 text-cyan-300"
                                  : "border-slate-800 bg-[#080d19] text-slate-300 hover:border-slate-700"
                              }`}
                            >
                              {opt.swatch && (
                                <span
                                  className="h-3 w-3 rounded-full border border-white/25"
                                  style={{ backgroundColor: opt.swatch }}
                                />
                              )}
                              <span>
                                {opt.name}
                                {opt.priceDelta > 0 ? ` (+${formatINR(opt.priceDelta)})` : ""}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Quantity & Actions */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="flex h-10 items-center rounded-lg border border-slate-800 bg-[#080d19]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-full w-9 items-center justify-center text-slate-300 hover:text-white"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold text-white">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="flex h-full w-9 items-center justify-center text-slate-300 hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, variantSummary, unitPrice, originalUnitPrice, qty);
                    onClose();
                  }}
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-zinc-950 transition-colors hover:bg-zinc-200"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to bag
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onBuyNow(product, variantSummary, unitPrice, originalUnitPrice, qty)
                  }
                  className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#ff4d2e] px-5 text-sm font-bold text-white transition-colors hover:bg-[#ff6247]"
                >
                  <Zap className="h-4 w-4" />
                  Buy now
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                    isWishlisted
                      ? "border-rose-500/60 bg-rose-500/15 text-rose-400"
                      : "border-slate-800 bg-[#080d19] text-slate-400 hover:text-white"
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
                </button>
              </div>

              {/* Delivery & Warranty */}
              <div className="mt-5 grid grid-cols-1 gap-2 rounded-xl border border-slate-800/80 bg-[#080d19] p-3.5 text-xs text-slate-300 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 shrink-0 text-cyan-400" />
                  <span>{product.delivery}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-400" />
                  <span>{product.warranty}</span>
                </div>
              </div>

              {/* Specifications */}
              <div className="mt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Key Specifications
                </h3>
                <dl className="mt-2 divide-y divide-slate-800/70 rounded-xl border border-slate-800/80 bg-[#080d19]">
                  {product.specifications.map((spec) => (
                    <div key={spec.label} className="flex justify-between gap-4 px-3.5 py-2 text-xs">
                      <dt className="text-slate-400">{spec.label}</dt>
                      <dd className="text-right font-semibold text-slate-200">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
