import React, { useState } from "react";
import { SlidersHorizontal, RotateCcw } from "lucide-react";
import { BRANDS } from "../data/products";
import { FilterState, SortOption } from "../types/product";
import { formatINR } from "../utils/format";

interface FilterToolbarProps {
  filters: FilterState;
  onChange: (patch: Partial<FilterState>) => void;
  onReset: () => void;
  resultCount: number;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  filters,
  onChange,
  onReset,
  resultCount,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const hasActiveFilters =
    filters.brand !== "All" ||
    filters.maxPrice < 100000 ||
    filters.minRating > 0 ||
    filters.minDiscount > 0 ||
    filters.inStockOnly ||
    filters.category !== "All" ||
    filters.search.trim() !== "";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filters.brand}
            onChange={(e) => onChange({ brand: e.target.value })}
            aria-label="Filter by brand"
            className="h-9 rounded-full border border-zinc-800 bg-[#141416] px-4 text-xs font-semibold text-zinc-200 focus:border-[#ff4d2e] focus:outline-none"
          >
            {BRANDS.map((brand) => (
              <option key={brand} value={brand}>
                {brand === "All" ? "All brands" : brand}
              </option>
            ))}
          </select>

          <select
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value as SortOption })}
            aria-label="Sort products"
            className="h-9 rounded-full border border-zinc-800 bg-[#141416] px-4 text-xs font-semibold text-zinc-200 focus:border-[#ff4d2e] focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Highest Rated</option>
            <option value="newest">Newest</option>
            <option value="discount-desc">Biggest Discount</option>
          </select>

          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            aria-expanded={showAdvanced}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors ${
              showAdvanced
                ? "border-[#ff4d2e] bg-[#ff4d2e]/15 text-[#ff4d2e]"
                : "border-zinc-800 bg-[#141416] text-zinc-300 hover:border-zinc-700"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-zinc-400">
          <span>
            <strong className="text-white">{resultCount}</strong> products
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 font-bold text-[#ff4d2e] hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {showAdvanced && (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-zinc-800 bg-[#141416] p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-zinc-300">
              <span>Max Price</span>
              <span className="text-[#ff4d2e]">{formatINR(filters.maxPrice)}</span>
            </div>
            <input
              type="range"
              min={3000}
              max={100000}
              step={1000}
              value={filters.maxPrice}
              onChange={(e) => onChange({ maxPrice: Number(e.target.value) })}
              className="mt-2 w-full accent-[#ff4d2e]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300">
              Minimum Rating
            </label>
            <select
              value={filters.minRating}
              onChange={(e) => onChange({ minRating: Number(e.target.value) })}
              className="mt-1.5 h-9 w-full rounded-lg border border-zinc-800 bg-[#0a0a0b] px-3 text-xs text-zinc-200 focus:border-[#ff4d2e] focus:outline-none"
            >
              <option value={0}>Any rating</option>
              <option value={4.3}>4.3★ &amp; above</option>
              <option value={4.5}>4.5★ &amp; above</option>
              <option value={4.7}>4.7★ &amp; above</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300">
              Minimum Discount
            </label>
            <select
              value={filters.minDiscount}
              onChange={(e) => onChange({ minDiscount: Number(e.target.value) })}
              className="mt-1.5 h-9 w-full rounded-lg border border-zinc-800 bg-[#0a0a0b] px-3 text-xs text-zinc-200 focus:border-[#ff4d2e] focus:outline-none"
            >
              <option value={0}>Any discount</option>
              <option value={15}>15% off or more</option>
              <option value={25}>25% off or more</option>
              <option value={35}>35% off or more</option>
            </select>
          </div>

          <div className="flex items-end pb-1">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-zinc-300">
              <input
                type="checkbox"
                checked={filters.inStockOnly}
                onChange={(e) => onChange({ inStockOnly: e.target.checked })}
                className="h-4 w-4 rounded border-zinc-700 accent-[#ff4d2e]"
              />
              In stock only
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
