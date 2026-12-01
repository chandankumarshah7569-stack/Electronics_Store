import React from "react";
import { CATEGORIES } from "../data/products";
import { Category } from "../types/product";

interface CategoryBarProps {
  activeCategory: Category;
  onSelectCategory: (category: Category) => void;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <div id="categories" className="flex items-center gap-2 overflow-x-auto pb-1">
      {CATEGORIES.map((cat) => {
        const isActive = activeCategory === cat;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelectCategory(cat)}
            aria-pressed={isActive}
            className={`shrink-0 rounded-lg border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
              isActive
                ? "border-cyan-400 bg-cyan-400 text-slate-950 shadow-sm shadow-cyan-400/20"
                : "border-slate-800 bg-[#0d1526] text-slate-300 hover:border-slate-700 hover:text-white"
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
};
