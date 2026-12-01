import React, { useMemo } from "react";
import { Zap } from "lucide-react";
import { CATEGORIES } from "../data/products";
import { Category } from "../types/product";
import { PillNav, PillNavItem } from "./PillNav";

interface TopElementBarProps {
  activeCategory: Category;
  onSelectCategory: (category: Category) => void;
}

export const TopElementBar: React.FC<TopElementBarProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  const navItems: PillNavItem[] = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        label: cat,
        href: `#cat-${cat.toLowerCase()}`,
        ariaLabel: `Filter by ${cat}`,
      })),
    []
  );

  const activeHref = `#cat-${activeCategory.toLowerCase()}`;

  return (
    <section
      id="categories"
      aria-label="Top electronics categories"
      className="border-b border-zinc-900 bg-[#0d0d0f]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="shrink-0">
          <h2 className="text-sm font-black uppercase tracking-wider text-white sm:text-base">
            Top electronics
          </h2>
          <p className="text-xs text-zinc-400">
            Discover products designed for everyday life.
          </p>
        </div>

        <PillNav
          logo={<Zap className="h-4 w-4 text-[#ff4d2e]" />}
          logoAlt="VOLTIX All Categories"
          items={navItems}
          activeHref={activeHref}
          baseColor="#141416"
          pillColor="#1f1f23"
          pillTextColor="#d4d4d8"
          hoveredPillTextColor="#ff4d2e"
          activePillColor="#ff4d2e"
          activePillTextColor="#ffffff"
          onItemClick={(_item, idx) => {
            const cat = CATEGORIES[idx];
            if (cat) onSelectCategory(cat);
          }}
        />
      </div>
    </section>
  );
};
