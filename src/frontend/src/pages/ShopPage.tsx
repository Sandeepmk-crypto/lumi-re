import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/data/products";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { useProducts } from "@/hooks/useProducts";
import { ChevronDown, Loader2, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

interface ShopPageProps {
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  onAddToCart: (product: Product, size: string) => void;
}

const priceRanges = [
  { label: "Under ₹10,000", min: 0, max: 10000 },
  { label: "₹10,000 – ₹25,000", min: 10000, max: 25000 },
  { label: "₹25,000+", min: 25000, max: Number.POSITIVE_INFINITY },
];

export function ShopPage({
  activeCategory,
  onCategoryChange,
  onAddToCart,
}: ShopPageProps) {
  const bp = useBreakpoint();
  const { products, isLoading } = useProducts();
  const [filterOpen, setFilterOpen] = useState(false);
  const [priceRange, setPriceRange] = useState<{
    min: number;
    max: number;
  } | null>(null);
  const [sortBy, setSortBy] = useState("featured");

  const categories = [
    "All",
    ...Array.from(new Set(products.map((p) => p.category))),
  ];

  const filtered = products
    .filter((p) => activeCategory === "All" || p.category === activeCategory)
    .filter(
      (p) =>
        !priceRange || (p.price >= priceRange.min && p.price <= priceRange.max),
    )
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "newest") return a.isNew ? -1 : 1;
      return 0;
    });

  const FilterPanel = () => (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-body text-[10px] tracking-[0.2em] text-gold mb-3">
          CATEGORIES
        </p>
        {categories.map((cat) => (
          <button
            type="button"
            key={cat}
            onClick={() => onCategoryChange(cat)}
            className={`block w-full text-left py-1.5 font-body text-xs transition-colors ${
              activeCategory === cat
                ? "text-gold"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-ocid="shop.tab"
          >
            {cat}
          </button>
        ))}
      </div>
      <div className="border-t border-border pt-5">
        <p className="font-body text-[10px] tracking-[0.2em] text-gold mb-3">
          PRICE
        </p>
        {priceRanges.map((pr) => (
          <button
            type="button"
            key={pr.label}
            onClick={() =>
              setPriceRange(
                priceRange?.min === pr.min
                  ? null
                  : { min: pr.min, max: pr.max },
              )
            }
            className={`block w-full text-left py-1.5 font-body text-xs transition-colors ${
              priceRange?.min === pr.min
                ? "text-gold"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-ocid="shop.radio"
          >
            {pr.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <main className="min-h-screen">
      <div className="px-5 md:px-10 lg:px-20 pt-8 pb-6 border-b border-border max-w-screen-2xl mx-auto">
        <p className="font-body text-[10px] tracking-[0.3em] text-gold mb-1">
          LUMIÈRE
        </p>
        <h1 className="font-display text-3xl md:text-4xl">Shop All</h1>
      </div>

      <div className="max-w-screen-2xl mx-auto flex">
        {bp.isDesktop && (
          <aside className="w-56 flex-shrink-0 border-r border-border px-6 pt-8 sticky top-[73px] h-[calc(100vh-73px)] overflow-y-auto">
            <FilterPanel />
          </aside>
        )}

        <div className="flex-1 px-5 md:px-8 lg:px-10 pt-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              {!bp.isDesktop && (
                <button
                  type="button"
                  onClick={() => setFilterOpen(true)}
                  className="flex items-center gap-1.5 text-xs font-body tracking-[0.12em] border border-border px-3 py-2 hover:border-gold hover:text-gold transition-all"
                  data-ocid="shop.open_modal_button"
                >
                  <SlidersHorizontal size={13} />
                  FILTER
                </button>
              )}
              <p className="font-body text-xs text-muted-foreground">
                {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
              </p>
            </div>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-transparent border border-border pl-3 pr-7 py-2 font-body text-xs text-foreground/70 focus:outline-none focus:border-gold cursor-pointer"
                data-ocid="shop.select"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
              <ChevronDown
                size={12}
                className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground"
              />
            </div>
          </div>

          {bp.isTablet && (
            <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-6">
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => onCategoryChange(cat)}
                  className={`flex-shrink-0 px-4 py-1.5 font-body text-[11px] tracking-[0.1em] border transition-all ${
                    activeCategory === cat
                      ? "border-gold text-gold"
                      : "border-border text-muted-foreground hover:border-foreground/50"
                  }`}
                  data-ocid="shop.tab"
                >
                  {cat.toUpperCase()}
                </button>
              ))}
            </div>
          )}

          {isLoading ? (
            <div className="flex justify-center py-24">
              <Loader2 size={24} className="animate-spin text-gold" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-24 text-center" data-ocid="shop.empty_state">
              <p className="font-display text-2xl mb-2">No pieces found</p>
              <p className="font-body text-sm text-muted-foreground">
                Try adjusting your filters
              </p>
              <button
                type="button"
                onClick={() => {
                  onCategoryChange("All");
                  setPriceRange(null);
                }}
                className="mt-6 font-body text-xs tracking-[0.15em] text-gold border-b border-gold pb-0.5"
                data-ocid="shop.button"
              >
                CLEAR FILTERS
              </button>
            </div>
          ) : (
            <div
              className="grid gap-4 md:gap-5 pb-16"
              style={{
                gridTemplateColumns: bp.isMobile
                  ? "repeat(2, 1fr)"
                  : bp.isTablet
                    ? "repeat(3, 1fr)"
                    : "repeat(4, 1fr)",
              }}
            >
              {filtered.map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onAddToCart={onAddToCart}
                  index={i}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {filterOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-background/70 nav-blur z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFilterOpen(false)}
            />
            <motion.div
              className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border px-6 pt-5 pb-10 max-h-[75vh] overflow-y-auto"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              data-ocid="shop.sheet"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="font-display text-base tracking-[0.1em]">
                  FILTERS
                </span>
                <button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  className="p-1 hover:text-gold transition-colors"
                  data-ocid="shop.close_button"
                >
                  <X size={18} />
                </button>
              </div>
              <FilterPanel />
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="mt-8 w-full py-3 bg-gold text-primary-foreground font-body text-xs tracking-[0.15em]"
                data-ocid="shop.primary_button"
              >
                APPLY FILTERS
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}
