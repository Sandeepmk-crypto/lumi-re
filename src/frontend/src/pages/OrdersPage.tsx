import { OrderStatus, PaymentMethod } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { useActor } from "@/hooks/useActor";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Package } from "lucide-react";

function formatPrice(cents: bigint) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(cents) / 100);
}

function formatDate(ns: bigint) {
  return new Date(Number(ns) / 1_000_000).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const statusColors: Record<OrderStatus, string> = {
  [OrderStatus.pending]:
    "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  [OrderStatus.confirmed]: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  [OrderStatus.delivered]: "bg-green-500/20 text-green-400 border-green-500/30",
  [OrderStatus.cancelled]: "bg-red-500/20 text-red-400 border-red-500/30",
};

interface OrdersPageProps {
  onClose: () => void;
}

export function OrdersPage({ onClose }: OrdersPageProps) {
  const { actor } = useActor();
  const { data: orders, isLoading } = useQuery({
    queryKey: ["userOrders"],
    queryFn: () => actor!.getUserOrders(),
    enabled: !!actor,
  });

  return (
    <div className="fixed inset-0 z-50 bg-background overflow-y-auto">
      <div className="max-w-2xl mx-auto px-5 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="font-body text-[10px] tracking-[0.3em] text-gold mb-1">
              ACCOUNT
            </p>
            <h1 className="font-display text-2xl">My Orders</h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="font-body text-xs tracking-[0.15em] text-muted-foreground hover:text-gold transition-colors border-b border-border pb-0.5"
          >
            BACK TO SHOP
          </button>
        </div>

        {isLoading && (
          <div className="flex justify-center py-16">
            <Loader2 size={24} className="animate-spin text-gold" />
          </div>
        )}

        {!isLoading && (!orders || orders.length === 0) && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Package size={36} className="text-muted-foreground" />
            <p className="font-display text-lg">No orders yet</p>
            <p className="font-body text-xs text-muted-foreground">
              Your placed orders will appear here.
            </p>
          </div>
        )}

        {orders && orders.length > 0 && (
          <div className="flex flex-col gap-4">
            {[...orders].reverse().map((order) => (
              <div
                key={order.id.toString()}
                className="border border-border p-5"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-display text-sm">
                      Order #{order.id.toString()}
                    </p>
                    <p className="font-body text-[10px] text-muted-foreground mt-0.5">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-body tracking-[0.1em] px-2 py-1 border ${statusColors[order.status]}`}
                  >
                    {order.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex flex-col gap-1 mb-3">
                  {order.items.map((item) => (
                    <p
                      key={`${item.productId.toString()}-${item.size}`}
                      className="font-body text-xs text-muted-foreground"
                    >
                      Product #{item.productId.toString()} · Size: {item.size} ·
                      Qty: {item.quantity.toString()}
                    </p>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <span className="font-body text-[10px] tracking-[0.1em] text-muted-foreground">
                    {order.paymentMethod === PaymentMethod.cod
                      ? "CASH ON DELIVERY"
                      : "CARD PAYMENT"}
                  </span>
                  <span className="font-display text-sm">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
