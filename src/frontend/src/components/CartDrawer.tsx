import type { CartItem } from "@/App";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (id: string, size: string, delta: number) => void;
  onRemove: (id: string, size: string) => void;
  onCheckout: () => void;
}

function formatPrice(p: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(p);
}

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const bp = useBreakpoint();
  const total = items.reduce((acc, i) => acc + i.price * i.qty, 0);

  const isBottomSheet = !bp.lg;

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const panelVariants = isBottomSheet
    ? { hidden: { y: "100%" }, visible: { y: 0 } }
    : { hidden: { x: "100%" }, visible: { x: 0 } };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-background/70 nav-blur z-40"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{ duration: 0.25 }}
            onClick={onClose}
            data-ocid="cart.modal"
          />
          <motion.div
            className={`fixed z-50 bg-card flex flex-col ${
              isBottomSheet
                ? "bottom-0 left-0 right-0 rounded-t-[2px] max-h-[85vh]"
                : "top-0 right-0 bottom-0 w-96"
            }`}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            data-ocid="cart.sheet"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div className="flex items-center gap-2">
                <ShoppingBag size={16} className="text-gold" />
                <span className="font-display text-base tracking-[0.1em]">
                  YOUR BAG
                </span>
                {items.length > 0 && (
                  <span className="text-xs text-muted-foreground font-body">
                    ({items.length})
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1 hover:text-gold transition-colors"
                data-ocid="cart.close_button"
              >
                <X size={18} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div
                  className="h-48 flex flex-col items-center justify-center gap-3 text-center"
                  data-ocid="cart.empty_state"
                >
                  <ShoppingBag size={32} className="text-muted-foreground" />
                  <p className="font-body text-sm text-muted-foreground">
                    Your bag is empty
                  </p>
                  <p className="font-body text-xs text-muted-foreground/60">
                    Add pieces to begin your curation
                  </p>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-border">
                  {items.map((item, i) => (
                    <div
                      key={`${item.id}-${item.size}`}
                      className="py-4 flex gap-3"
                      data-ocid={`cart.item.${i + 1}`}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-20 object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-xs leading-snug">
                          {item.name}
                        </p>
                        <p className="font-body text-[10px] text-muted-foreground mt-0.5">
                          Size: {item.size}
                        </p>
                        <p className="font-body text-xs text-gold mt-1">
                          {formatPrice(item.price)}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.size, -1)}
                            className="w-6 h-6 border border-border flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
                            data-ocid={`cart.secondary_button.${i + 1}`}
                          >
                            <Minus size={10} />
                          </button>
                          <span className="font-body text-xs w-4 text-center">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, item.size, 1)}
                            className="w-6 h-6 border border-border flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
                            data-ocid={`cart.button.${i + 1}`}
                          >
                            <Plus size={10} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemove(item.id, item.size)}
                            className="ml-auto p-1 text-muted-foreground hover:text-destructive transition-colors"
                            data-ocid={`cart.delete_button.${i + 1}`}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-border">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-body text-xs tracking-[0.15em] text-muted-foreground">
                    SUBTOTAL
                  </span>
                  <span className="font-display text-base">
                    {formatPrice(total)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCheckout}
                  className="w-full py-3.5 bg-gold text-primary-foreground font-body text-xs tracking-[0.2em] hover:opacity-90 transition-opacity"
                  data-ocid="cart.submit_button"
                >
                  PROCEED TO CHECKOUT
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
