import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Star } from "lucide-react";
import { Product } from "../types/product";
import { formatINR } from "../utils/format";

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onOpenDetail: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onOpenDetail,
  onQuickAdd,
  index = 0,
}) => {
  const prefersReduced = useReducedMotion();
  const hasVariants = product.variants.length > 0;

  // Extract color swatches if present on variants
  const colorGroup = product.variants.find((v) =>
    v.options.some((o) => Boolean(o.swatch))
  );

  return (
    <motion.article
      layout={!prefersReduced}
      initial={prefersReduced ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.24) }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#141416] p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-700 hover:shadow-2xl hover:shadow-black/50 sm:p-4"
    >
      {/* Top Row: Badge + Wishlist */}
      <div className="mb-2 flex items-center justify-between">
        <div>
          {product.badge ? (
            <span className="inline-block rounded-full bg-[#ff4d2e] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              {product.badge}
            </span>
          ) : product.isNew ? (
            <span className="inline-block rounded-full bg-zinc-800 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-200">
              New
            </span>
          ) : (
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
              {product.brand}
            </span>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={prefersReduced ? undefined : { scale: 0.85 }}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
            isWishlisted
              ? "border-[#ff4d2e] bg-[#ff4d2e] text-white"
              : "border-zinc-800 bg-[#0a0a0b] text-zinc-400 hover:border-zinc-600 hover:text-white"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${isWishlisted ? "fill-current" : ""}`} />
        </motion.button>
      </div>

      {/* Product Image */}
      <div
        onClick={() => onOpenDetail(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenDetail(product);
          }
        }}
        aria-label={`View details for ${product.name}`}
        className="relative aspect-square w-full cursor-pointer overflow-hidden rounded-xl bg-[#0e0e10]"
      >
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
      </div>

      {/* Details */}
      <div className="mt-4 flex flex-1 flex-col">
        <h3
          onClick={() => onOpenDetail(product)}
          className="line-clamp-1 cursor-pointer text-sm font-black uppercase tracking-tight text-white transition-colors hover:text-[#ff4d2e] sm:text-base"
        >
          {product.name}
        </h3>

        <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">
          {product.brand} · {product.specifications[0]?.value || product.category}
        </p>

        {/* Swatches + Rating */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {colorGroup
              ? colorGroup.options.slice(0, 4).map((opt) => (
                  <span
                    key={opt.name}
                    title={opt.name}
                    className="h-3 w-3 rounded-full border border-white/20"
                    style={{ backgroundColor: opt.swatch }}
                  />
                ))
              : null}
          </div>

          <div className="flex items-center gap-1 text-xs text-zinc-400">
            <Star className="h-3 w-3 fill-[#ff4d2e] text-[#ff4d2e]" />
            <span className="font-semibold text-zinc-200">{product.rating.toFixed(1)}</span>
          </div>
        </div>

        {/* Price & White Pill CTA */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-800/80 pt-3.5">
          <div>
            <span className="block text-base font-extrabold text-white">
              {formatINR(product.price)}
            </span>
            <span className="text-[11px] text-zinc-500 line-through">
              {formatINR(product.originalPrice)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => (hasVariants ? onOpenDetail(product) : onQuickAdd(product))}
            className="h-9 shrink-0 rounded-full bg-white px-4 text-xs font-bold text-zinc-950 transition-all hover:bg-zinc-200 active:scale-95"
          >
            {hasVariants ? "Choose variant" : "Add to bag"}
          </button>
        </div>
      </div>
    </motion.article>
  );
};
