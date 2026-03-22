import { OrderStatus, PaymentMethod, type Product } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/context/AuthContext";
import { useActor } from "@/hooks/useActor";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Key,
  Loader2,
  Pencil,
  Plus,
  Settings,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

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

const emptyProduct: Omit<Product, "id"> = {
  name: "",
  category: "",
  subcategory: "",
  price: BigInt(0),
  originalPrice: BigInt(0),
  images: [""],
  description: "",
  sizes: [],
  colors: [],
  rating: 0,
  reviewCount: BigInt(0),
  isNew: false,
  isTrending: false,
};

interface AdminDashboardProps {
  onClose: () => void;
}

export function AdminDashboard({ onClose }: AdminDashboardProps) {
  const { isAdmin } = useAuth();
  const { actor } = useActor();
  const qc = useQueryClient();

  const [productDialog, setProductDialog] = useState<{
    open: boolean;
    editing: Product | null;
  }>({
    open: false,
    editing: null,
  });
  const [deleteConfirm, setDeleteConfirm] = useState<bigint | null>(null);
  const [form, setForm] = useState<Omit<Product, "id"> & { id?: bigint }>(
    emptyProduct,
  );
  const [sizesInput, setSizesInput] = useState("");
  const [colorsInput, setColorsInput] = useState("");
  const [stripeKey, setStripeKey] = useState("");
  const [savingStripe, setSavingStripe] = useState(false);

  const { data: products, isLoading: loadingProducts } = useQuery({
    queryKey: ["adminProducts"],
    queryFn: () => actor!.getAllProducts(),
    enabled: !!actor && isAdmin,
  });

  const { data: orders, isLoading: loadingOrders } = useQuery({
    queryKey: ["adminOrders"],
    queryFn: () => actor!.getAllOrders(),
    enabled: !!actor && isAdmin,
  });

  const { data: stripeConfigured } = useQuery({
    queryKey: ["stripeConfigured"],
    queryFn: () => actor!.isStripeConfigured(),
    enabled: !!actor && isAdmin,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!actor) return;
      const productData: Product = {
        id: form.id ?? BigInt(0),
        name: form.name,
        category: form.category,
        subcategory: form.subcategory,
        price: BigInt(Math.round(Number(form.price))),
        originalPrice: BigInt(Math.round(Number(form.originalPrice))),
        images: form.images.filter(Boolean),
        description: form.description,
        sizes: sizesInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        colors: colorsInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        rating: Number(form.rating),
        reviewCount: BigInt(Number(form.reviewCount)),
        isNew: form.isNew,
        isTrending: form.isTrending,
      };
      if (form.id !== undefined) {
        await actor.editProduct(productData);
        toast.success("Product updated");
      } else {
        await actor.addProduct(productData);
        toast.success("Product added");
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminProducts"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      setProductDialog({ open: false, editing: null });
    },
    onError: () => toast.error("Failed to save product"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) return;
      await actor.deleteProduct(id);
      toast.success("Product deleted");
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminProducts"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      setDeleteConfirm(null);
    },
    onError: () => toast.error("Failed to delete product"),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: bigint; status: OrderStatus }) => {
      if (!actor) return;
      await actor.updateOrderStatus(id, status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminOrders"] });
      toast.success("Order status updated");
    },
    onError: () => toast.error("Failed to update order status"),
  });

  function openAdd() {
    setForm({ ...emptyProduct });
    setSizesInput("");
    setColorsInput("");
    setProductDialog({ open: true, editing: null });
  }

  function openEdit(p: Product) {
    setForm({ ...p });
    setSizesInput(p.sizes.join(", "));
    setColorsInput(p.colors.join(", "));
    setProductDialog({ open: true, editing: p });
  }

  async function handleSaveStripe() {
    if (!actor || !stripeKey.trim()) return;
    setSavingStripe(true);
    try {
      await actor.setStripeConfiguration({
        secretKey: stripeKey.trim(),
        allowedCountries: ["IN", "US", "GB", "AU", "CA"],
      });
      toast.success("Stripe configured successfully");
      qc.invalidateQueries({ queryKey: ["stripeConfigured"] });
      setStripeKey("");
    } catch {
      toast.error("Failed to save Stripe key");
    } finally {
      setSavingStripe(false);
    }
  }

  if (!isAdmin) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center gap-4">
        <ShieldAlert size={40} className="text-muted-foreground" />
        <p className="font-display text-xl">Access Denied</p>
        <p className="font-body text-sm text-muted-foreground">
          You don't have admin privileges.
        </p>
        <Button onClick={onClose} variant="outline">
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-background overflow-y-auto">
      <div className="max-w-5xl mx-auto px-5 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="font-body text-[10px] tracking-[0.3em] text-gold mb-1">
              ADMIN
            </p>
            <h1 className="font-display text-2xl">Dashboard</h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="font-body text-xs tracking-[0.15em] text-muted-foreground hover:text-gold transition-colors border-b border-border pb-0.5"
          >
            EXIT DASHBOARD
          </button>
        </div>

        <Tabs defaultValue="products">
          <TabsList className="mb-6 bg-muted/30">
            <TabsTrigger
              value="products"
              className="font-body text-xs tracking-[0.1em]"
            >
              PRODUCTS
            </TabsTrigger>
            <TabsTrigger
              value="orders"
              className="font-body text-xs tracking-[0.1em]"
            >
              ORDERS
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="font-body text-xs tracking-[0.1em]"
            >
              SETTINGS
            </TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products">
            <div className="flex items-center justify-between mb-5">
              <p className="font-body text-xs text-muted-foreground">
                {products?.length ?? 0} products
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    if (!actor) return;
                    try {
                      await actor.initializeCatalog();
                      qc.invalidateQueries({ queryKey: ["adminProducts"] });
                      qc.invalidateQueries({ queryKey: ["products"] });
                      toast.success("Catalog seeded with sample products");
                    } catch (e: unknown) {
                      const msg = e instanceof Error ? e.message : String(e);
                      if (msg.includes("already initialized"))
                        toast.info("Catalog already seeded");
                      else toast.error("Failed to seed catalog");
                    }
                  }}
                  className="font-body text-[10px] tracking-[0.1em]"
                >
                  SEED CATALOG
                </Button>
                <Button
                  size="sm"
                  onClick={openAdd}
                  className="bg-gold text-primary-foreground hover:opacity-90 font-body text-[10px] tracking-[0.1em]"
                >
                  <Plus size={13} className="mr-1" /> ADD PRODUCT
                </Button>
              </div>
            </div>

            {loadingProducts ? (
              <div className="flex justify-center py-12">
                <Loader2 size={24} className="animate-spin text-gold" />
              </div>
            ) : !products?.length ? (
              <div className="text-center py-12">
                <p className="font-body text-sm text-muted-foreground">
                  No products yet. Add one or seed the catalog.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-border">
                      {[
                        "ID",
                        "Name",
                        "Category",
                        "Price",
                        "Status",
                        "Actions",
                      ].map((h) => (
                        <th
                          key={h}
                          className="py-2 pr-4 font-body text-[10px] tracking-[0.15em] text-muted-foreground"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {products.map((p) => (
                      <tr
                        key={p.id.toString()}
                        className="hover:bg-muted/20 transition-colors"
                      >
                        <td className="py-3 pr-4 font-body text-xs text-muted-foreground">
                          #{p.id.toString()}
                        </td>
                        <td className="py-3 pr-4 font-display text-sm">
                          {p.name}
                        </td>
                        <td className="py-3 pr-4 font-body text-xs text-muted-foreground">
                          {p.category}
                        </td>
                        <td className="py-3 pr-4 font-body text-xs">
                          {formatPrice(p.price)}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex gap-1">
                            {p.isNew && (
                              <span className="text-[9px] px-1.5 py-0.5 bg-gold/20 text-gold border border-gold/30">
                                NEW
                              </span>
                            )}
                            {p.isTrending && (
                              <span className="text-[9px] px-1.5 py-0.5 bg-blue-500/20 text-blue-400 border border-blue-500/30">
                                TRENDING
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => openEdit(p)}
                              className="p-1.5 hover:text-gold transition-colors"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirm(p.id)}
                              className="p-1.5 hover:text-destructive transition-colors"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders">
            {loadingOrders ? (
              <div className="flex justify-center py-12">
                <Loader2 size={24} className="animate-spin text-gold" />
              </div>
            ) : !orders?.length ? (
              <div className="text-center py-12">
                <p className="font-body text-sm text-muted-foreground">
                  No orders yet.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-border">
                      {[
                        "Order",
                        "Date",
                        "Items",
                        "Total",
                        "Payment",
                        "Status",
                      ].map((h) => (
                        <th
                          key={h}
                          className="py-2 pr-4 font-body text-[10px] tracking-[0.15em] text-muted-foreground"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {[...orders].reverse().map((order) => (
                      <tr
                        key={order.id.toString()}
                        className="hover:bg-muted/20 transition-colors"
                      >
                        <td className="py-3 pr-4 font-display text-sm">
                          #{order.id.toString()}
                        </td>
                        <td className="py-3 pr-4 font-body text-xs text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="py-3 pr-4 font-body text-xs text-muted-foreground">
                          {order.items.length} items
                        </td>
                        <td className="py-3 pr-4 font-body text-xs">
                          {formatPrice(order.totalAmount)}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="font-body text-[10px] text-muted-foreground">
                            {order.paymentMethod === PaymentMethod.cod
                              ? "COD"
                              : "CARD"}
                          </span>
                        </td>
                        <td className="py-3">
                          <Select
                            value={order.status}
                            onValueChange={(v) =>
                              updateStatusMutation.mutate({
                                id: order.id,
                                status: v as OrderStatus,
                              })
                            }
                          >
                            <SelectTrigger
                              className={`h-7 text-[10px] font-body w-32 border ${statusColors[order.status]}`}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.values(OrderStatus).map((s) => (
                                <SelectItem
                                  key={s}
                                  value={s}
                                  className="text-xs font-body"
                                >
                                  {s.toUpperCase()}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <div className="max-w-md">
              <div className="border border-border p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Key size={16} className="text-gold" />
                  <h3 className="font-display text-base">
                    Stripe Configuration
                  </h3>
                </div>
                {stripeConfigured && (
                  <div className="mb-4 text-xs font-body text-green-400 bg-green-500/10 border border-green-500/20 px-3 py-2">
                    ✓ Stripe is configured and active
                  </div>
                )}
                <p className="font-body text-xs text-muted-foreground mb-4">
                  Enter your Stripe secret key to enable card payments. Get your
                  key from the{" "}
                  <a
                    href="https://dashboard.stripe.com/apikeys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold underline"
                  >
                    Stripe dashboard
                  </a>
                  .
                </p>
                <div className="flex flex-col gap-3">
                  <div>
                    <Label className="font-body text-[10px] tracking-[0.15em] text-muted-foreground">
                      STRIPE SECRET KEY
                    </Label>
                    <Input
                      type="password"
                      placeholder="sk_live_..."
                      value={stripeKey}
                      onChange={(e) => setStripeKey(e.target.value)}
                      className="mt-1 bg-muted/30 border-border focus:border-gold font-body text-sm"
                    />
                  </div>
                  <Button
                    onClick={handleSaveStripe}
                    disabled={!stripeKey.trim() || savingStripe}
                    className="bg-gold text-primary-foreground hover:opacity-90 font-body text-xs tracking-[0.1em]"
                  >
                    {savingStripe ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      "SAVE STRIPE KEY"
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Product dialog */}
      <Dialog
        open={productDialog.open}
        onOpenChange={(o) => setProductDialog((d) => ({ ...d, open: o }))}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display text-base">
              {productDialog.editing ? "Edit Product" : "Add Product"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 mt-2">
            {(
              [
                { field: "name", label: "Name", type: "text" },
                { field: "category", label: "Category", type: "text" },
                { field: "subcategory", label: "Subcategory", type: "text" },
                { field: "description", label: "Description", type: "text" },
              ] as const
            ).map(({ field, label }) => (
              <div key={field}>
                <Label className="font-body text-[10px] tracking-[0.1em] text-muted-foreground">
                  {label.toUpperCase()}
                </Label>
                <Input
                  className="mt-1 bg-muted/30 border-border focus:border-gold font-body text-sm"
                  value={String(form[field] ?? "")}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, [field]: e.target.value }))
                  }
                />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="font-body text-[10px] tracking-[0.1em] text-muted-foreground">
                  PRICE (₹)
                </Label>
                <Input
                  className="mt-1 bg-muted/30 border-border focus:border-gold font-body text-sm"
                  type="number"
                  value={Number(form.price)}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      price: BigInt(Math.round(Number(e.target.value))),
                    }))
                  }
                />
              </div>
              <div>
                <Label className="font-body text-[10px] tracking-[0.1em] text-muted-foreground">
                  ORIGINAL PRICE (₹)
                </Label>
                <Input
                  className="mt-1 bg-muted/30 border-border focus:border-gold font-body text-sm"
                  type="number"
                  value={Number(form.originalPrice)}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      originalPrice: BigInt(Math.round(Number(e.target.value))),
                    }))
                  }
                />
              </div>
            </div>
            <div>
              <Label className="font-body text-[10px] tracking-[0.1em] text-muted-foreground">
                IMAGE URL
              </Label>
              <Input
                className="mt-1 bg-muted/30 border-border focus:border-gold font-body text-sm"
                value={form.images[0] ?? ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, images: [e.target.value] }))
                }
              />
            </div>
            <div>
              <Label className="font-body text-[10px] tracking-[0.1em] text-muted-foreground">
                SIZES (comma-separated)
              </Label>
              <Input
                className="mt-1 bg-muted/30 border-border focus:border-gold font-body text-sm"
                placeholder="XS, S, M, L, XL"
                value={sizesInput}
                onChange={(e) => setSizesInput(e.target.value)}
              />
            </div>
            <div>
              <Label className="font-body text-[10px] tracking-[0.1em] text-muted-foreground">
                COLORS (comma-separated)
              </Label>
              <Input
                className="mt-1 bg-muted/30 border-border focus:border-gold font-body text-sm"
                placeholder="Black, White, Gold"
                value={colorsInput}
                onChange={(e) => setColorsInput(e.target.value)}
              />
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 font-body text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isNew}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isNew: e.target.checked }))
                  }
                  className="accent-[oklch(0.78_0.11_82)]"
                />
                Is New
              </label>
              <label className="flex items-center gap-2 font-body text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isTrending}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isTrending: e.target.checked }))
                  }
                  className="accent-[oklch(0.78_0.11_82)]"
                />
                Is Trending
              </label>
            </div>
            <div className="flex gap-3 mt-2">
              <Button
                variant="outline"
                onClick={() => setProductDialog({ open: false, editing: null })}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={() => saveMutation.mutate()}
                disabled={saveMutation.isPending}
                className="flex-1 bg-gold text-primary-foreground hover:opacity-90 font-body text-xs tracking-[0.1em]"
              >
                {saveMutation.isPending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : productDialog.editing ? (
                  "UPDATE"
                ) : (
                  "ADD"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirm dialog */}
      <Dialog
        open={deleteConfirm !== null}
        onOpenChange={(o) => !o && setDeleteConfirm(null)}
      >
        <DialogContent className="max-w-sm bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display text-base">
              Delete Product
            </DialogTitle>
          </DialogHeader>
          <p className="font-body text-sm text-muted-foreground">
            Are you sure you want to delete this product? This cannot be undone.
          </p>
          <div className="flex gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirm(null)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                deleteConfirm !== null && deleteMutation.mutate(deleteConfirm)
              }
              disabled={deleteMutation.isPending}
              className="flex-1"
            >
              {deleteMutation.isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                "DELETE"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
