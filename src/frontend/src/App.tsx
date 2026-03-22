import { CartDrawer } from "@/components/CartDrawer";
import { Navigation } from "@/components/Navigation";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import type { Product } from "@/data/products";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { AdminDashboard } from "@/pages/AdminDashboard";
import { AdminLoginPage } from "@/pages/AdminLoginPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { HomePage } from "@/pages/HomePage";
import { OrdersPage } from "@/pages/OrdersPage";
import { ShopPage } from "@/pages/ShopPage";
import { UserLoginPage } from "@/pages/UserLoginPage";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  size: string;
  qty: number;
}

type Page = "home" | "shop" | "admin" | "orders" | "login" | "admin-login";

function AppInner() {
  const bp = useBreakpoint();
  const { isAuthenticated, isAdmin, login } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [activeCategory, setActiveCategory] = useState("All");
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Redirects after auth state changes
  useEffect(() => {
    if (currentPage === "login" && isAuthenticated) {
      setCurrentPage("home");
    }
    if (currentPage === "admin-login" && isAuthenticated && isAdmin) {
      setCurrentPage("admin");
    }
  }, [isAuthenticated, isAdmin, currentPage]);

  const cartCount = cartItems.reduce((acc, i) => acc + i.qty, 0);

  const handleAddToCart = useCallback((product: Product, size: string) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === product.id && i.size === size);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id && i.size === size ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          size,
          qty: 1,
        },
      ];
    });
    toast.success(`${product.name} added to bag`, {
      description: `Size ${size}`,
      style: {
        background: "oklch(0.11 0.006 285)",
        border: "1px solid oklch(0.78 0.11 82 / 0.4)",
        color: "oklch(0.93 0.01 90)",
      },
    });
  }, []);

  const handleUpdateQty = useCallback(
    (id: string, size: string, delta: number) => {
      setCartItems((prev) =>
        prev
          .map((i) =>
            i.id === id && i.size === size ? { ...i, qty: i.qty + delta } : i,
          )
          .filter((i) => i.qty > 0),
      );
    },
    [],
  );

  const handleRemove = useCallback((id: string, size: string) => {
    setCartItems((prev) =>
      prev.filter((i) => !(i.id === id && i.size === size)),
    );
  }, []);

  const handleCheckoutSuccess = useCallback(() => {
    setCartItems([]);
    setCartOpen(false);
  }, []);

  if (currentPage === "login") {
    return (
      <UserLoginPage
        onLogin={login}
        onNavigate={(page) => setCurrentPage(page as Page)}
      />
    );
  }

  if (currentPage === "admin-login") {
    return (
      <AdminLoginPage
        onLogin={login}
        onNavigate={(page) => setCurrentPage(page as Page)}
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
      />
    );
  }

  if (currentPage === "admin") {
    return <AdminDashboard onClose={() => setCurrentPage("home")} />;
  }

  if (currentPage === "orders") {
    return <OrdersPage onClose={() => setCurrentPage("home")} />;
  }

  return (
    <div className="dark min-h-screen bg-background text-foreground">
      <Navigation
        cartCount={cartCount}
        onCartOpen={() => setCartOpen(true)}
        currentPage={currentPage}
        onNavigate={(page) => setCurrentPage(page as Page)}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      <div className={bp.isMobile ? "pt-14 pb-16" : ""}>
        {currentPage === "home" && (
          <HomePage
            onNavigate={(p) => setCurrentPage(p as Page)}
            onAddToCart={handleAddToCart}
          />
        )}
        {currentPage === "shop" && (
          <ShopPage
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            onAddToCart={handleAddToCart}
          />
        )}
      </div>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutPage
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={cartItems}
        onSuccess={handleCheckoutSuccess}
      />

      <Toaster position={bp.isMobile ? "bottom-center" : "top-right"} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
