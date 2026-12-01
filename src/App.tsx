import { useCallback, useEffect, useMemo, useState } from "react";
import { MotionConfig, motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { ArrowUp, ArrowRight } from "lucide-react";
import { PRODUCTS } from "./data/products";
import { CartItem, Category, FilterState, Product } from "./types/product";
import { safeReadStorage, safeWriteStorage } from "./utils/storage";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { TrustBar } from "./components/TrustBar";
import { TopElementBar } from "./components/TopElementBar";
import { FilterToolbar } from "./components/FilterToolbar";
import { ProductCard } from "./components/ProductCard";
import { DealsSection } from "./components/DealsSection";
import { StudioFeature } from "./components/StudioFeature";
import { TestimonialsSection } from "./components/TestimonialsSection";
import { DropBanner } from "./components/DropBanner";
import { Footer } from "./components/Footer";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { CartDrawer } from "./components/CartDrawer";
import { WishlistDrawer } from "./components/WishlistDrawer";
import { MobileMenuDrawer } from "./components/MobileMenuDrawer";
import { AccountModal, DemoOrderRecord } from "./components/AccountModal";
import { AuthModal, AuthUser } from "./components/AuthModal";
import { Toast } from "./components/Toast";

const INITIAL_FILTERS: FilterState = {
  search: "",
  category: "All",
  brand: "All",
  maxPrice: 100000,
  minRating: 0,
  minDiscount: 0,
  inStockOnly: false,
  sort: "featured",
};

export function App() {
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [cart, setCart] = useState<CartItem[]>(() => safeReadStorage("voltix_cart", []));
  const [wishlist, setWishlist] = useState<string[]>(() => safeReadStorage("voltix_wishlist", []));
  const [demoOrders, setDemoOrders] = useState<DemoOrderRecord[]>(() =>
    safeReadStorage("voltix_demo_orders", [])
  );
  const [user, setUser] = useState<AuthUser | null>(null);

  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<"cart" | "checkout">("cart");
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    safeWriteStorage("voltix_cart", cart);
  }, [cart]);

  useEffect(() => {
    safeWriteStorage("voltix_wishlist", wishlist);
  }, [wishlist]);

  useEffect(() => {
    safeWriteStorage("voltix_demo_orders", demoOrders);
  }, [demoOrders]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
          return fetch("/api/orders")
            .then((r) => (r.ok ? r.json() : null))
            .then((ordData) => {
              if (ordData?.orders) setDemoOrders(ordData.orders);
            });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 520);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const updateFilters = useCallback((patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSearchChange = useCallback(
    (q: string) => {
      updateFilters({ search: q });
    },
    [updateFilters]
  );

  const filteredProducts = useMemo(() => {
    const q = filters.search.trim().toLowerCase();

    let list = PRODUCTS.filter((p) => {
      if (filters.category !== "All" && p.category !== filters.category) return false;
      if (filters.brand !== "All" && p.brand !== filters.brand) return false;
      if (p.price > filters.maxPrice) return false;
      if (p.rating < filters.minRating) return false;
      if (p.discount < filters.minDiscount) return false;
      if (filters.inStockOnly && !p.inStock) return false;

      if (q) {
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.keywords.some((k) => k.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });

    switch (filters.sort) {
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "rating-desc":
        list = [...list].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case "newest":
        list = [...list].sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
        break;
      case "discount-desc":
        list = [...list].sort((a, b) => b.discount - a.discount);
        break;
      default:
        break;
    }

    return list;
  }, [filters]);

  const featuredProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === "studiobeat-headphones") || PRODUCTS[0],
    []
  );
  const dealProducts = useMemo(() => PRODUCTS.filter((p) => p.isDeal), []);
  const wishlistProducts = useMemo(
    () => wishlist.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => Boolean(p)),
    [wishlist]
  );

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const toggleWishlist = useCallback(
    (id: string) => {
      const product = PRODUCTS.find((p) => p.id === id);
      if (!product) return;

      setWishlist((prev) => {
        const exists = prev.includes(id);
        if (exists) {
          showToast(`Removed ${product.name} from wishlist`);
          return prev.filter((item) => item !== id);
        }
        showToast(`Saved ${product.name} to wishlist`);
        return [...prev, id];
      });
    },
    [showToast]
  );

  const addToCart = useCallback(
    (
      product: Product,
      variantSummary = "Standard",
      unitPrice = product.price,
      originalUnitPrice = product.originalPrice,
      qty = 1
    ) => {
      const key = `${product.id}__${variantSummary}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + qty } : i
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            brand: product.brand,
            image: product.images[0],
            variantSummary,
            unitPrice,
            originalUnitPrice,
            quantity: qty,
          },
        ];
      });
      showToast(`Added ${product.name} to bag`);
    },
    [showToast]
  );

  const handleBuyNow = useCallback(
    (
      product: Product,
      variantSummary: string,
      unitPrice: number,
      originalUnitPrice: number,
      qty: number
    ) => {
      addToCart(product, variantSummary, unitPrice, originalUnitPrice, qty);
      setDetailProduct(null);
      setCartInitialStep("checkout");
      setCartOpen(true);
    },
    [addToCart]
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
      )
    );
  }, []);

  const removeCartItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handlePlaceDemoOrder = useCallback(
    async (summary: {
      name: string;
      phone: string;
      address: string;
      paymentMethod: string;
      total: number;
    }) => {
      let record: DemoOrderRecord = {
        id: `VLT-${Math.floor(100000 + Math.random() * 900000)}`,
        date: new Date().toLocaleDateString("en-IN"),
        name: summary.name,
        paymentMethod: summary.paymentMethod,
        total: summary.total,
        itemCount: totalCartCount,
      };

      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...summary, itemCount: totalCartCount }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.order) record = data.order;
        }
      } catch {
        // Fallback to local storage
      }

      setDemoOrders((prev) => [record, ...prev]);
      setCart([]);
      showToast("Demo order saved");
    },
    [totalCartCount, showToast]
  );

  const handleExploreCategory = useCallback(
    (category: Category) => {
      updateFilters({ category });
      document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
    },
    [updateFilters]
  );

  const handleLogout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setUser(null);
    setAccountOpen(false);
    showToast("Signed out");
  }, [showToast]);

  const handleMobileNavigate = useCallback(
    (target: "home" | "categories" | "deals" | "wishlist" | "account" | "about") => {
      if (target === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (target === "categories") {
        document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" });
      } else if (target === "deals") {
        document.getElementById("deals")?.scrollIntoView({ behavior: "smooth" });
      } else if (target === "wishlist") {
        setWishlistOpen(true);
      } else if (target === "account") {
        if (user) setAccountOpen(true);
        else setAuthOpen(true);
      } else if (target === "about") {
        document.querySelector("footer")?.scrollIntoView({ behavior: "smooth" });
      }
    },
    [user]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#0a0a0b] text-white">
        {/* Scroll Progress Bar */}
        <motion.div
          style={{ scaleX }}
          className="fixed left-0 right-0 top-0 z-50 h-[2px] origin-left bg-[#ff4d2e]"
          aria-hidden="true"
        />

        <Navbar
          searchQuery={filters.search}
          onSearchChange={handleSearchChange}
          products={PRODUCTS}
          onSelectProduct={(p) => setDetailProduct(p)}
          onSelectCategory={handleExploreCategory}
          wishlistCount={wishlist.length}
          cartCount={totalCartCount}
          user={user}
          onOpenWishlist={() => setWishlistOpen(true)}
          onOpenCart={() => {
            setCartInitialStep("cart");
            setCartOpen(true);
          }}
          onOpenAccount={() => {
            if (user) setAccountOpen(true);
            else setAuthOpen(true);
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onLogoClick={() => {
            setFilters(INITIAL_FILTERS);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />

        <main className="flex-1">
          <TopElementBar
            activeCategory={filters.category}
            onSelectCategory={handleExploreCategory}
          />

          <Hero
            featuredProduct={featuredProduct}
            onShopFeatured={() => setDetailProduct(featuredProduct)}
          />

          <TrustBar />

          {/* Catalog Section */}
          <section id="catalog" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ff4d2e]">
                  THE LINEUP
                </span>
                <h2 className="mt-1 text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                  SHOP THE TECH
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setFilters(INITIAL_FILTERS)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition-colors hover:text-white"
              >
                View all products
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <FilterToolbar
              filters={filters}
              onChange={updateFilters}
              onReset={() => setFilters(INITIAL_FILTERS)}
              resultCount={filteredProducts.length}
            />

            {filteredProducts.length > 0 ? (
              <motion.div
                layout
                className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((product, idx) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={idx}
                      isWishlisted={wishlist.includes(product.id)}
                      onToggleWishlist={toggleWishlist}
                      onOpenDetail={(p) => setDetailProduct(p)}
                      onQuickAdd={(p) => addToCart(p)}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 rounded-2xl border border-dashed border-zinc-800 bg-[#141416] px-6 py-14 text-center"
              >
                <p className="text-sm font-medium text-zinc-300">
                  No electronics matched your search or selected filters.
                </p>
                <button
                  type="button"
                  onClick={() => setFilters(INITIAL_FILTERS)}
                  className="mt-4 rounded-full bg-[#ff4d2e] px-5 py-2 text-xs font-bold text-white hover:bg-[#ff6247]"
                >
                  Reset all filters
                </button>
              </motion.div>
            )}
          </section>

          <DealsSection deals={dealProducts} onOpenDetail={(p) => setDetailProduct(p)} />

          <StudioFeature
            onFindGear={() => {
              document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
            }}
            onPlayFilm={() => {
              showToast("Studio film preview is a demo placeholder.");
            }}
          />

          <TestimonialsSection />

          <DropBanner
            onSubscribe={(email) => {
              showToast(`Subscribed ${email} to VOLTIX early drops`);
            }}
          />
        </main>

        <Footer onSelectCategory={handleExploreCategory} onShowToast={showToast} />

        {/* Modals & Drawers */}
        <ProductDetailModal
          product={detailProduct}
          isWishlisted={detailProduct ? wishlist.includes(detailProduct.id) : false}
          onClose={() => setDetailProduct(null)}
          onToggleWishlist={toggleWishlist}
          onAddToCart={addToCart}
          onBuyNow={handleBuyNow}
        />

        <CartDrawer
          isOpen={cartOpen}
          initialStep={cartInitialStep}
          items={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={updateCartQty}
          onRemoveItem={removeCartItem}
          onPlaceDemoOrder={handlePlaceDemoOrder}
        />

        <WishlistDrawer
          isOpen={wishlistOpen}
          products={wishlistProducts}
          onClose={() => setWishlistOpen(false)}
          onRemove={toggleWishlist}
          onMoveToCart={(p) => {
            if (p.variants.length > 0) {
              setWishlistOpen(false);
              setDetailProduct(p);
            } else {
              addToCart(p);
            }
          }}
        />

        <MobileMenuDrawer
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          onNavigate={handleMobileNavigate}
        />

        <AccountModal
          isOpen={accountOpen}
          user={user}
          onClose={() => setAccountOpen(false)}
          onOpenAuth={() => setAuthOpen(true)}
          onLogout={handleLogout}
          orders={demoOrders}
          onShowToast={showToast}
        />

        <AuthModal
          isOpen={authOpen}
          onClose={() => setAuthOpen(false)}
          onAuthSuccess={(loggedInUser, message) => {
            setUser(loggedInUser);
            showToast(message);
            fetch("/api/orders")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (d?.orders) setDemoOrders(d.orders);
              })
              .catch(() => {});
          }}
        />

        <Toast message={toastMsg} />

        {/* Scroll-to-Top Button */}
        <AnimatePresence>
          {showScrollTop && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Scroll to top"
              className="fixed bottom-6 right-6 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700 bg-[#141416]/95 text-[#ff4d2e] shadow-lg backdrop-blur transition-colors hover:border-[#ff4d2e] hover:bg-zinc-900"
            >
              <ArrowUp className="h-4 w-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
