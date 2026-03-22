import { categories } from "@/data/products";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  onNavigate: (page: string) => void;
}

const navLinks = [
  { label: "New Arrivals", page: "home" },
  { label: "Shop All", page: "shop" },
  { label: "Lookbook", page: "home" },
  { label: "About", page: "home" },
];

export function MobileDrawer({
  open,
  onClose,
  activeCategory,
  onCategoryChange,
  onNavigate,
}: MobileDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-background/70 nav-blur z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed top-0 left-0 bottom-0 w-72 bg-card z-50 flex flex-col"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            data-ocid="nav.sheet"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <span className="font-display text-lg tracking-[0.15em]">
                LUMIÈRE
              </span>
              <button
                type="button"
                onClick={onClose}
                className="p-1 hover:text-gold transition-colors"
                data-ocid="nav.close_button"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex flex-col gap-1 mb-8">
                {navLinks.map((link) => (
                  <button
                    type="button"
                    key={link.label}
                    onClick={() => {
                      onNavigate(link.page);
                      onClose();
                    }}
                    className="text-left py-3 font-display text-base border-b border-border/40 hover:text-gold transition-colors"
                    data-ocid="nav.link"
                  >
                    {link.label}
                  </button>
                ))}
              </div>

              <p className="font-body text-[10px] tracking-[0.2em] text-muted-foreground mb-3">
                CATEGORIES
              </p>
              <div className="flex flex-col gap-1">
                {categories.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => {
                      onCategoryChange(cat);
                      onNavigate("shop");
                      onClose();
                    }}
                    className={`text-left py-2.5 font-body text-sm transition-colors ${
                      activeCategory === cat
                        ? "text-gold"
                        : "text-foreground/70 hover:text-foreground"
                    }`}
                    data-ocid="nav.tab"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </nav>

            <div className="px-6 py-5 border-t border-border">
              <p className="font-body text-[10px] tracking-[0.15em] text-muted-foreground">
                © {new Date().getFullYear()} LUMIÈRE. All rights reserved.
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
