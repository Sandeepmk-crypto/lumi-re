import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/AuthContext";
import { categories } from "@/data/products";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import {
  Heart,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { MobileDrawer } from "./MobileDrawer";

interface NavigationProps {
  cartCount: number;
  onCartOpen: () => void;
  currentPage: string;
  onNavigate: (page: string) => void;
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
}

const megaNavLinks = [
  { label: "New Arrivals", sub: ["This Week", "This Month", "Back in Stock"] },
  {
    label: "Collections",
    sub: ["Resort 2026", "Evening Edit", "Classics", "Limited Edition"],
  },
  {
    label: "Categories",
    sub: ["Outerwear", "Dresses", "Eveningwear", "Knitwear", "Bottoms"],
  },
  { label: "Lookbook", sub: [] },
];

export function Navigation({
  cartCount,
  onCartOpen,
  currentPage,
  onNavigate,
  activeCategory,
  onCategoryChange,
}: NavigationProps) {
  const bp = useBreakpoint();
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState<string | null>(null);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const handleAdminNav = () => {
    if (isAuthenticated && isAdmin) {
      onNavigate("admin");
    } else {
      onNavigate("admin-login");
    }
  };

  const UserMenu = () =>
    isAuthenticated ? (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="p-1.5 text-foreground/70 hover:text-gold transition-colors relative"
            data-ocid="nav.button"
          >
            <User size={16} strokeWidth={1.5} />
            {isAdmin && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-gold" />
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44 bg-card border-border">
          {isAdmin && (
            <>
              <DropdownMenuItem
                onClick={() => onNavigate("admin")}
                className="font-body text-xs text-gold cursor-pointer"
              >
                <LayoutDashboard size={13} className="mr-2" />
                Admin Dashboard
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem
            onClick={() => onNavigate("orders")}
            className="font-body text-xs cursor-pointer"
          >
            <Package size={13} className="mr-2" />
            My Orders
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={logout}
            className="font-body text-xs text-destructive cursor-pointer"
          >
            <LogOut size={13} className="mr-2" />
            Log Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ) : (
      <button
        type="button"
        onClick={() => onNavigate("login")}
        className="p-1.5 text-foreground/70 hover:text-gold transition-colors flex items-center gap-1 font-body text-[10px] tracking-[0.1em]"
        data-ocid="nav.button"
      >
        <LogIn size={15} strokeWidth={1.5} />
      </button>
    );

  // ── MOBILE ──────────────────────────────────────────────────────────────────
  if (bp.isMobile) {
    return (
      <>
        <header
          className={`fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-3 transition-all duration-300 ${
            scrolled
              ? "bg-background/95 nav-blur border-b border-border"
              : "bg-transparent"
          }`}
        >
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="p-1"
            data-ocid="nav.open_modal_button"
          >
            <Menu size={20} />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="font-display text-lg tracking-[0.2em]"
            data-ocid="nav.link"
          >
            LUMIÈRE
          </button>
          <button
            type="button"
            onClick={onCartOpen}
            className="relative p-1"
            data-ocid="nav.button"
          >
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-gold text-primary-foreground text-[9px] flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </header>

        <nav
          className="fixed bottom-0 left-0 right-0 z-30 bg-card/95 nav-blur border-t border-border flex items-center"
          data-ocid="nav.panel"
        >
          {[
            { icon: Home, label: "Home", page: "home" },
            { icon: Store, label: "Shop", page: "shop" },
            { icon: Sparkles, label: "New", page: "home", highlight: true },
            { icon: Package, label: "Orders", page: "orders" },
            {
              icon: User,
              label: "Me",
              page: isAuthenticated ? "orders" : "login",
            },
          ].map(({ icon: Icon, label, page, highlight }) => (
            <button
              type="button"
              key={label}
              onClick={() => onNavigate(page)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-3 transition-colors ${
                currentPage === page && !highlight
                  ? "text-gold"
                  : highlight
                    ? "text-gold"
                    : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid="nav.tab"
            >
              <Icon size={20} strokeWidth={currentPage === page ? 2 : 1.5} />
              <span className="text-[9px] tracking-[0.1em] font-body">
                {label.toUpperCase()}
              </span>
            </button>
          ))}
        </nav>

        <MobileDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          activeCategory={activeCategory}
          onCategoryChange={onCategoryChange}
          onNavigate={onNavigate}
        />
      </>
    );
  }

  // ── TABLET ──────────────────────────────────────────────────────────────────
  if (bp.isTablet) {
    return (
      <header
        className={`sticky top-0 z-30 transition-all duration-300 ${
          scrolled ? "bg-background/95 nav-blur" : "bg-background"
        } border-b border-border`}
      >
        <div className="flex items-center justify-between px-5 py-3">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="font-display text-xl tracking-[0.2em]"
            data-ocid="nav.link"
          >
            LUMIÈRE
          </button>
          <div className="flex items-center gap-1 flex-1 max-w-xs mx-6">
            <div className="relative flex-1">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                placeholder="Search..."
                className="w-full bg-muted/40 border border-border pl-8 pr-3 py-1.5 text-xs font-body placeholder:text-muted-foreground focus:outline-none focus:border-gold transition-colors"
                data-ocid="nav.search_input"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="p-1.5 hover:text-gold transition-colors"
              data-ocid="nav.button"
            >
              <Heart size={18} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={onCartOpen}
              className="relative p-1.5 hover:text-gold transition-colors"
              data-ocid="nav.button"
            >
              <ShoppingBag size={18} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-gold text-primary-foreground text-[9px] flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            <UserMenu />
          </div>
        </div>
        <div className="flex overflow-x-auto scrollbar-hide border-t border-border/40">
          {categories.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => {
                onCategoryChange(cat);
                onNavigate("shop");
              }}
              className={`flex-shrink-0 px-5 py-2.5 text-[11px] font-body tracking-[0.12em] transition-all border-b-2 ${
                activeCategory === cat
                  ? "border-gold text-gold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
              data-ocid="nav.tab"
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>
      </header>
    );
  }

  // ── DESKTOP ──────────────────────────────────────────────────────────────────
  return (
    <header
      className={`sticky top-0 z-30 transition-all duration-300 border-b ${
        scrolled
          ? "bg-background/95 nav-blur border-border"
          : "bg-background border-border/50"
      }`}
    >
      <div className="max-w-screen-2xl mx-auto flex items-center justify-between px-10 py-4">
        <nav className="flex items-center gap-8">
          {megaNavLinks.map((link) => (
            <div
              key={link.label}
              className="relative"
              onMouseEnter={() => setMegaOpen(link.label)}
              onMouseLeave={() => setMegaOpen(null)}
            >
              <button
                type="button"
                className={`font-body text-xs tracking-[0.15em] gold-underline transition-colors ${
                  megaOpen === link.label
                    ? "text-gold"
                    : "text-foreground/80 hover:text-foreground"
                }`}
                onClick={() =>
                  link.label === "Categories" && onNavigate("shop")
                }
                data-ocid="nav.link"
              >
                {link.label.toUpperCase()}
              </button>
              {link.sub.length > 0 && megaOpen === link.label && (
                <div
                  className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-card border border-border min-w-40 py-3 shadow-gold z-50"
                  data-ocid="nav.dropdown_menu"
                >
                  {link.sub.map((sub) => (
                    <button
                      type="button"
                      key={sub}
                      className="block w-full text-left px-5 py-2 font-body text-xs tracking-wide text-muted-foreground hover:text-gold hover:bg-muted/30 transition-colors"
                      onClick={() => {
                        onNavigate("shop");
                        setMegaOpen(null);
                        if (categories.includes(sub)) onCategoryChange(sub);
                      }}
                      data-ocid="nav.link"
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={handleAdminNav}
            className="font-body text-xs tracking-[0.15em] text-muted-foreground/50 hover:text-muted-foreground gold-underline transition-colors"
            data-ocid="nav.link"
          >
            ADMIN
          </button>
        </nav>

        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="absolute left-1/2 -translate-x-1/2 font-display text-2xl tracking-[0.25em]"
          data-ocid="nav.link"
        >
          LUMIÈRE
        </button>

        <div className="flex items-center gap-5">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              type="text"
              placeholder="Search collection..."
              className="bg-transparent border border-border/50 pl-8 pr-3 py-1.5 text-xs font-body w-44 placeholder:text-muted-foreground focus:outline-none focus:border-gold focus:w-56 transition-all duration-300"
              data-ocid="nav.search_input"
            />
          </div>
          <button
            type="button"
            className="p-1.5 text-foreground/70 hover:text-gold transition-colors"
            data-ocid="nav.button"
          >
            <Heart size={16} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={onCartOpen}
            className="relative p-1.5 text-foreground/70 hover:text-gold transition-colors"
            data-ocid="nav.button"
          >
            <ShoppingBag size={16} strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-gold text-primary-foreground text-[9px] flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
