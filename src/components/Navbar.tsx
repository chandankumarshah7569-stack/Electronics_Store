import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Heart, ShoppingBag, User, Menu } from "lucide-react";
import { Category, Product } from "../types/product";
import { formatINR } from "../utils/format";
import { AuthUser } from "./AuthModal";

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (cat: Category) => void;
  wishlistCount: number;
  cartCount: number;
  user: AuthUser | null;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onOpenMobileMenu: () => void;
  onLogoClick: () => void;
}

const NAV_LINKS: Array<{ label: string; category: Category }> = [
  { label: "Mobiles", category: "Mobiles" },
  { label: "Computers", category: "Computers" },
  { label: "Audio", category: "Audio" },
  { label: "Wearables", category: "Wearables" },
  { label: "Gaming", category: "Gaming" },
];

export const Navbar: React.FC<NavbarProps> = ({
  searchQuery,
  onSearchChange,
  products,
  onSelectProduct,
  onSelectCategory,
  wishlistCount,
  cartCount,
  user,
  onOpenWishlist,
  onOpenCart,
  onOpenAccount,
  onOpenMobileMenu,
  onLogoClick,
}) => {
  const [localInput, setLocalInput] = useState(searchQuery);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [scrolled, setScrolled] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalInput(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onSearchChange(localInput);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [localInput, onSearchChange]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const trimmed = localInput.trim().toLowerCase();
  const suggestions = trimmed
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(trimmed) ||
            p.brand.toLowerCase().includes(trimmed) ||
            p.category.toLowerCase().includes(trimmed) ||
            p.keywords.some((k) => k.toLowerCase().includes(trimmed))
        )
        .slice(0, 6)
    : [];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      onSelectProduct(suggestions[activeIndex]);
      setSearchOpen(false);
      setActiveIndex(-1);
    } else if (e.key === "Escape") {
      setSearchOpen(false);
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
        scrolled
          ? "border-zinc-800/90 bg-[#0a0a0b]/90 backdrop-blur-md shadow-lg shadow-black/40"
          : "border-zinc-900 bg-[#0a0a0b]/95"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onLogoClick();
          }}
          className="flex shrink-0 items-center text-xl font-black uppercase tracking-tight text-white transition-opacity hover:opacity-90 sm:text-2xl"
          aria-label="VOLTIX Home"
        >
          VOLT<span className="text-[#ff4d2e]">IX</span>
        </a>

        {/* Center Minimal Nav Links */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => onSelectCategory(link.category)}
              className="text-xs font-semibold tracking-wide text-zinc-400 transition-colors hover:text-white"
            >
              {link.label}
            </button>
          ))}
          <a
            href="#support"
            className="text-xs font-semibold tracking-wide text-zinc-400 transition-colors hover:text-white"
          >
            Support
          </a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Expandable Search */}
          <div ref={wrapperRef} className="relative">
            <div className="flex items-center">
              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 220, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="mr-1.5 hidden overflow-hidden sm:block"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={localInput}
                      onChange={(e) => {
                        setLocalInput(e.target.value);
                        setActiveIndex(-1);
                      }}
                      onKeyDown={handleKeyDown}
                      placeholder="Search gear..."
                      aria-label="Search phones, laptops, audio"
                      className="h-9 w-full rounded-full border border-zinc-800 bg-[#141416] px-3.5 text-xs text-white placeholder-zinc-500 focus:border-[#ff4d2e] focus:outline-none"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Toggle search"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-800 bg-[#141416] text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
              >
                {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              </button>
            </div>

            <AnimatePresence>
              {searchOpen && trimmed.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-2xl border border-zinc-800 bg-[#141416] shadow-2xl"
                >
                  {suggestions.length > 0 ? (
                    <ul className="divide-y divide-zinc-800/80">
                      {suggestions.map((item, idx) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectProduct(item);
                              setSearchOpen(false);
                            }}
                            className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors ${
                              idx === activeIndex ? "bg-zinc-800" : "hover:bg-zinc-800/60"
                            }`}
                          >
                            <img
                              src={item.images[0]}
                              alt={item.name}
                              className="h-10 w-10 rounded-lg bg-zinc-900 object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-white">{item.name}</p>
                              <p className="text-[11px] text-zinc-400">
                                {item.brand} · {item.category}
                              </p>
                            </div>
                            <span className="text-xs font-bold text-[#ff4d2e]">
                              {formatINR(item.price)}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-4 py-3 text-xs text-zinc-400">
                      No results for &ldquo;{localInput}&rdquo;
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Wishlist */}
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Open wishlist (${wishlistCount} items)`}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-zinc-800 bg-[#141416] text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
          >
            <Heart className="h-4 w-4" />
            {wishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff4d2e] px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Account / Sign in */}
          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={user ? `Account (${user.name})` : "Sign in"}
            className="hidden h-9 items-center gap-1.5 rounded-full border border-zinc-800 bg-[#141416] px-3 text-xs font-semibold text-zinc-200 transition-colors hover:border-[#ff4d2e]/60 hover:text-white sm:flex"
          >
            {user ? (
              <>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#ff4d2e] text-[10px] font-extrabold text-white">
                  {user.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="max-w-[80px] truncate">{user.name.split(" ")[0]}</span>
              </>
            ) : (
              <>
                <User className="h-3.5 w-3.5 text-[#ff4d2e]" />
                <span>Sign in</span>
              </>
            )}
          </button>

          {/* Bag / Cart */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag (${cartCount} items)`}
            className="relative flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-bold text-zinc-950 transition-transform hover:bg-zinc-200 active:scale-95"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Bag</span>
            <motion.span
              key={cartCount}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff4d2e] px-1 text-[10px] font-extrabold text-white"
            >
              {cartCount}
            </motion.span>
          </button>

          {/* Mobile Menu */}
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-800 bg-[#141416] text-zinc-300 hover:text-white md:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="border-t border-zinc-900 px-4 py-2 sm:hidden">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-500" />
          <input
            type="text"
            value={localInput}
            onChange={(e) => setLocalInput(e.target.value)}
            placeholder="Search phones, laptops, audio..."
            aria-label="Search phones, laptops, audio"
            className="h-8 w-full rounded-full border border-zinc-800 bg-[#141416] pl-8 pr-8 text-xs text-white placeholder-zinc-500 focus:border-[#ff4d2e] focus:outline-none"
          />
          {localInput && (
            <button
              type="button"
              onClick={() => {
                setLocalInput("");
                onSearchChange("");
              }}
              aria-label="Clear search"
              className="absolute right-2.5 text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </motion.header>
  );
};
