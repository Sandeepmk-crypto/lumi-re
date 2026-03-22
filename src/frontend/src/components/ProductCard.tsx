import { Badge } from "@/components/ui/badge";
import type { Product } from "@/data/products";
import { Heart, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, size: string) => void;
  index?: number;
}

function formatPrice(p: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(p);
}

export function ProductCard({
  product,
  onAddToCart,
  index = 0,
}: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const [saved, setSaved] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  function handleAddToCart() {
    const size = selectedSize ?? product.sizes[1] ?? product.sizes[0];
    onAddToCart(product, size);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-ocid={`product.item.${index + 1}`}
    >
      {/* Image Container */}
      <div className="relative overflow-hidden bg-card aspect-[4/5]">
        <motion.img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
          animate={{ scale: hovered ? 1.04 : 1 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        />

        {/* Gold border on hover */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          style={{ boxShadow: "inset 0 0 0 1px oklch(0.78 0.11 82 / 0.5)" }}
        />

        {/* Tag badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {product.isNew && (
            <span className="text-[10px] font-body font-500 tracking-[0.15em] px-2 py-0.5 bg-gold text-primary-foreground lumiere-letter-spacing">
              NEW
            </span>
          )}
          {product.tag && (
            <span
              className={`text-[10px] font-body tracking-[0.15em] px-2 py-0.5 ${
                product.tag === "Sale"
                  ? "bg-foreground text-background"
                  : "border border-gold text-gold bg-background/80"
              }`}
            >
              {product.tag.toUpperCase()}
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          className="absolute top-3 right-3 p-1.5 transition-opacity duration-200 opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95"
          onClick={() => setSaved((s) => !s)}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          data-ocid={`product.toggle.${index + 1}`}
        >
          <Heart
            size={18}
            className={saved ? "fill-gold text-gold" : "text-foreground/70"}
          />
        </button>

        {/* Quick-add overlay — desktop hover */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.25 }}
              className="absolute bottom-0 left-0 right-0 bg-background/95 nav-blur p-3 hidden md:block"
            >
              {/* Size selector */}
              <div className="flex gap-1.5 mb-2 justify-center">
                {product.sizes.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`text-[11px] w-8 h-7 tracking-wide transition-all ${
                      selectedSize === s
                        ? "bg-gold text-primary-foreground"
                        : "border border-border text-muted-foreground hover:border-gold hover:text-gold"
                    }`}
                    data-ocid={`product.button.${index + 1}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full py-2 text-[11px] tracking-[0.15em] font-body transition-all flex items-center justify-center gap-2 bg-foreground text-background hover:bg-gold hover:text-primary-foreground"
                data-ocid={`product.primary_button.${index + 1}`}
              >
                <ShoppingBag size={13} />
                {addedFeedback ? "ADDED" : "ADD TO BAG"}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Product Info */}
      <div className="pt-3 pb-4 flex flex-col gap-0.5">
        <p className="text-[10px] tracking-[0.2em] text-muted-foreground font-body uppercase">
          {product.category}
        </p>
        <h3 className="font-display text-sm font-medium text-foreground leading-snug">
          {product.name}
        </h3>
        <div className="flex items-center gap-2 mt-1">
          <span className="font-body text-sm text-foreground">
            {formatPrice(product.price)}
          </span>
          {product.originalPrice && (
            <span className="font-body text-xs text-muted-foreground line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>
      </div>

      {/* Mobile add button */}
      <button
        type="button"
        onClick={handleAddToCart}
        className="md:hidden mt-auto py-2.5 text-[11px] tracking-[0.15em] font-body border border-border text-foreground hover:border-gold hover:text-gold transition-all flex items-center justify-center gap-2"
        data-ocid={`product.secondary_button.${index + 1}`}
      >
        <ShoppingBag size={13} />
        {addedFeedback ? "ADDED" : "ADD TO BAG"}
      </button>
    </motion.article>
  );
}
