import type { CartItem } from "@/App";
import { OrderStatus, PaymentMethod } from "@/backend";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { useActor } from "@/hooks/useActor";
import { CheckCircle2, CreditCard, Loader2, Truck, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

function formatPrice(p: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(p);
}

interface CheckoutPageProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onSuccess: () => void;
}

interface AddressForm {
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
}

type Step = "review" | "address" | "payment" | "success";

export function CheckoutPage({
  open,
  onClose,
  items,
  onSuccess,
}: CheckoutPageProps) {
  const { actor } = useActor();
  const { isAuthenticated, login } = useAuth();
  const [step, setStep] = useState<Step>("review");
  const [address, setAddress] = useState<AddressForm>({
    name: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<bigint | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState<boolean | null>(
    null,
  );

  const total = items.reduce((acc, i) => acc + i.price * i.qty, 0);

  async function checkStripe() {
    if (!actor) return false;
    try {
      const configured = await actor.isStripeConfigured();
      setStripeConfigured(configured);
      return configured;
    } catch {
      setStripeConfigured(false);
      return false;
    }
  }

  async function handleProceedToPayment() {
    if (
      !address.name ||
      !address.address ||
      !address.city ||
      !address.pincode ||
      !address.phone
    ) {
      toast.error("Please fill all address fields");
      return;
    }
    await checkStripe();
    setStep("payment");
  }

  async function handleCOD() {
    if (!actor) return;
    setLoading(true);
    try {
      const orderItems = items.map((i) => ({
        productId: BigInt(i.id),
        quantity: BigInt(i.qty),
        size: i.size,
        color: "",
        price: BigInt(Math.round(i.price * 100)),
      }));
      const id = await actor.placeOrder(
        orderItems,
        BigInt(Math.round(total * 100)),
        PaymentMethod.cod,
      );
      setOrderId(id);
      await actor.clearCart();
      onSuccess();
      setStep("success");
    } catch (_e) {
      toast.error("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleStripeCheckout() {
    if (!actor) return;
    setLoading(true);
    try {
      const shoppingItems = items.map((i) => ({
        productName: i.name,
        currency: "inr",
        quantity: BigInt(i.qty),
        priceInCents: BigInt(Math.round(i.price * 100)),
        productDescription: `Size: ${i.size}`,
      }));
      const origin = window.location.origin;
      const sessionUrl = await actor.createCheckoutSession(
        shoppingItems,
        `${origin}?checkout=success`,
        `${origin}?checkout=cancel`,
      );
      window.location.href = sessionUrl;
    } catch (_e) {
      toast.error("Failed to initiate Stripe checkout. Please try again.");
      setLoading(false);
    }
  }

  function handleClose() {
    setStep("review");
    setAddress({
      name: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      phone: "",
    });
    setOrderId(null);
    onClose();
  }

  if (!open) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-background/80 nav-blur z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={step !== "success" ? handleClose : undefined}
          />
          <motion.div
            className="fixed inset-x-0 bottom-0 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 z-50 bg-card border border-border w-full md:max-w-lg md:rounded-sm max-h-[90vh] overflow-y-auto"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <p className="font-body text-[10px] tracking-[0.25em] text-gold">
                  {step === "review"
                    ? "STEP 1 OF 3"
                    : step === "address"
                      ? "STEP 2 OF 3"
                      : step === "payment"
                        ? "STEP 3 OF 3"
                        : ""}
                </p>
                <h2 className="font-display text-base">
                  {step === "review" && "Order Review"}
                  {step === "address" && "Delivery Address"}
                  {step === "payment" && "Payment"}
                  {step === "success" && "Order Placed"}
                </h2>
              </div>
              {step !== "success" && (
                <button
                  type="button"
                  onClick={handleClose}
                  className="p-1 hover:text-gold transition-colors"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div className="px-6 py-6">
              {/* Step 1: Review */}
              {step === "review" && (
                <div>
                  {!isAuthenticated && (
                    <div className="mb-4 p-4 border border-gold/40 bg-gold/5 text-sm font-body text-gold">
                      <p className="mb-2">Please log in to place an order.</p>
                      <Button
                        onClick={login}
                        size="sm"
                        className="bg-gold text-primary-foreground hover:opacity-90"
                      >
                        Log In
                      </Button>
                    </div>
                  )}
                  <div className="flex flex-col gap-3 mb-6">
                    {items.map((item) => (
                      <div
                        key={`${item.id}-${item.size}`}
                        className="flex gap-3"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-18 object-cover"
                        />
                        <div className="flex-1">
                          <p className="font-display text-xs">{item.name}</p>
                          <p className="font-body text-[10px] text-muted-foreground">
                            Size: {item.size} · Qty: {item.qty}
                          </p>
                          <p className="font-body text-xs text-gold">
                            {formatPrice(item.price * item.qty)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between py-3 border-t border-border">
                    <span className="font-body text-xs tracking-[0.15em] text-muted-foreground">
                      TOTAL
                    </span>
                    <span className="font-display text-base">
                      {formatPrice(total)}
                    </span>
                  </div>
                  <Button
                    className="w-full mt-4 bg-gold text-primary-foreground hover:opacity-90 font-body text-xs tracking-[0.2em] py-3 h-auto"
                    disabled={!isAuthenticated}
                    onClick={() => setStep("address")}
                  >
                    CONTINUE TO ADDRESS
                  </Button>
                </div>
              )}

              {/* Step 2: Address */}
              {step === "address" && (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 gap-3">
                    {(
                      [
                        {
                          field: "name",
                          label: "Full Name",
                          placeholder: "Your name",
                        },
                        {
                          field: "address",
                          label: "Address",
                          placeholder: "Street address",
                        },
                        { field: "city", label: "City", placeholder: "City" },
                        {
                          field: "state",
                          label: "State",
                          placeholder: "State",
                        },
                        {
                          field: "pincode",
                          label: "Pincode",
                          placeholder: "6-digit pincode",
                        },
                        {
                          field: "phone",
                          label: "Phone",
                          placeholder: "10-digit mobile number",
                        },
                      ] as const
                    ).map(({ field, label, placeholder }) => (
                      <div key={field}>
                        <Label className="font-body text-[10px] tracking-[0.15em] text-muted-foreground">
                          {label.toUpperCase()}
                        </Label>
                        <Input
                          className="mt-1 bg-muted/30 border-border focus:border-gold font-body text-sm"
                          placeholder={placeholder}
                          value={address[field]}
                          onChange={(e) =>
                            setAddress((a) => ({
                              ...a,
                              [field]: e.target.value,
                            }))
                          }
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3 mt-2">
                    <Button
                      variant="outline"
                      onClick={() => setStep("review")}
                      className="flex-1 font-body text-xs tracking-[0.15em]"
                    >
                      BACK
                    </Button>
                    <Button
                      className="flex-1 bg-gold text-primary-foreground hover:opacity-90 font-body text-xs tracking-[0.2em] h-auto py-3"
                      onClick={handleProceedToPayment}
                    >
                      CONTINUE
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 3: Payment */}
              {step === "payment" && (
                <div className="flex flex-col gap-4">
                  <p className="font-body text-xs text-muted-foreground">
                    Choose how you'd like to pay
                  </p>

                  {stripeConfigured && (
                    <button
                      type="button"
                      onClick={handleStripeCheckout}
                      disabled={loading}
                      className="flex items-center gap-4 p-4 border border-border hover:border-gold transition-all text-left"
                    >
                      <CreditCard
                        size={20}
                        className="text-gold flex-shrink-0"
                      />
                      <div>
                        <p className="font-display text-sm">Pay with Card</p>
                        <p className="font-body text-[11px] text-muted-foreground">
                          Secure payment via Stripe
                        </p>
                      </div>
                      {loading && (
                        <Loader2 size={16} className="ml-auto animate-spin" />
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleCOD}
                    disabled={loading}
                    className="flex items-center gap-4 p-4 border border-border hover:border-gold transition-all text-left"
                  >
                    <Truck size={20} className="text-gold flex-shrink-0" />
                    <div>
                      <p className="font-display text-sm">Cash on Delivery</p>
                      <p className="font-body text-[11px] text-muted-foreground">
                        Pay when your order arrives
                      </p>
                    </div>
                    {loading && (
                      <Loader2 size={16} className="ml-auto animate-spin" />
                    )}
                  </button>

                  <div className="flex justify-between py-3 border-t border-border">
                    <span className="font-body text-xs tracking-[0.15em] text-muted-foreground">
                      ORDER TOTAL
                    </span>
                    <span className="font-display text-base">
                      {formatPrice(total)}
                    </span>
                  </div>

                  <Button
                    variant="outline"
                    onClick={() => setStep("address")}
                    className="font-body text-xs tracking-[0.15em]"
                  >
                    BACK
                  </Button>
                </div>
              )}

              {/* Success */}
              {step === "success" && (
                <div className="flex flex-col items-center gap-4 py-6 text-center">
                  <CheckCircle2 size={48} className="text-gold" />
                  <div>
                    <h3 className="font-display text-xl mb-1">Order Placed!</h3>
                    {orderId && (
                      <p className="font-body text-xs text-muted-foreground">
                        Order #{orderId.toString()}
                      </p>
                    )}
                    <p className="font-body text-sm text-muted-foreground mt-2">
                      Your order has been confirmed. We'll notify you when it
                      ships.
                    </p>
                  </div>
                  <Button
                    className="bg-gold text-primary-foreground hover:opacity-90 font-body text-xs tracking-[0.2em] px-8 py-3 h-auto"
                    onClick={handleClose}
                  >
                    CONTINUE SHOPPING
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
