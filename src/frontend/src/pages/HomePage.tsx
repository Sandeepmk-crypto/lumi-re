import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/data/products";
import { useBreakpoint } from "@/hooks/useBreakpoint";
import { useProducts } from "@/hooks/useProducts";
import { ArrowRight, ChevronRight, Loader2 } from "lucide-react";
import { motion, useInView } from "motion/react";
import { useRef } from "react";

interface HomePageProps {
  onNavigate: (page: string) => void;
  onAddToCart: (product: Product, size: string) => void;
}

function FadeSection({
  children,
  delay = 0,
}: { children: React.ReactNode; delay?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function HomePage({ onNavigate, onAddToCart }: HomePageProps) {
  const bp = useBreakpoint();
  const { products, isLoading } = useProducts();

  return (
    <main>
      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section
        className="relative min-h-[100svh] flex flex-col justify-end"
        data-ocid="home.section"
      >
        <div className="absolute inset-0 overflow-hidden">
          <motion.img
            src="/assets/generated/lumiere-hero.dim_1600x900.jpg"
            alt="LUMIÈRE Campaign"
            className="w-full h-full object-cover object-center"
            initial={{ scale: 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-background/40 to-transparent" />
        </div>

        <div className="relative z-10 px-5 pb-24 sm:pb-16 md:px-12 lg:px-20 max-w-screen-xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <p className="font-body text-[10px] tracking-[0.35em] text-gold mb-4">
              RESORT COLLECTION 2026
            </p>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="font-display leading-[0.95] mb-6"
            style={{
              fontSize: bp.isDesktop
                ? "clamp(4rem, 7vw, 7rem)"
                : bp.isTablet
                  ? "clamp(3rem, 6vw, 5rem)"
                  : "clamp(2.8rem, 11vw, 4.5rem)",
            }}
          >
            The Art
            <br />
            <em className="not-italic text-gold">of Dressing</em>
            <br />
            Well.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="font-body text-sm text-foreground/60 max-w-sm mb-8 leading-relaxed"
          >
            Curated luxury for the discerning wardrobe. Each piece selected for
            its craftsmanship, longevity, and quiet authority.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="flex flex-wrap gap-3"
          >
            <button
              type="button"
              onClick={() => onNavigate("shop")}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-gold text-primary-foreground font-body text-xs tracking-[0.2em] hover:opacity-90 transition-opacity"
              data-ocid="home.primary_button"
            >
              SHOP COLLECTION
              <ArrowRight size={14} />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("shop")}
              className="inline-flex items-center gap-2 px-7 py-3.5 border border-foreground/30 text-foreground font-body text-xs tracking-[0.2em] hover:border-gold hover:text-gold transition-all"
              data-ocid="home.secondary_button"
            >
              VIEW LOOKBOOK
            </button>
          </motion.div>
        </div>

        <motion.div
          className="absolute bottom-8 right-6 lg:right-12 flex-col items-center gap-2 z-10 hidden md:flex"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.6 }}
        >
          <div className="w-px h-12 bg-gradient-to-b from-gold/60 to-transparent" />
          <p className="font-body text-[9px] tracking-[0.25em] text-gold/70 rotate-90 origin-center translate-x-3">
            SCROLL
          </p>
        </motion.div>
      </section>

      {/* ── TICKER ───────────────────────────────────────────────────────── */}
      <section className="border-y border-border py-3 overflow-hidden bg-card">
        <div
          className="flex gap-12 font-body text-[10px] tracking-[0.25em] text-muted-foreground whitespace-nowrap"
          style={{ animation: "marquee 20s linear infinite" }}
        >
          {(["a", "b", "c"] as const)
            .flatMap((suffix) => [
              {
                k: `ship-${suffix}`,
                t: "FREE SHIPPING ON ORDERS ABOVE ₹5,000",
              },
              { k: `div1-${suffix}`, t: "✶" },
              { k: `new-${suffix}`, t: "NEW ARRIVALS EVERY WEDNESDAY" },
              { k: `div2-${suffix}`, t: "✶" },
              { k: `gift-${suffix}`, t: "COMPLIMENTARY GIFT WRAPPING" },
              { k: `div3-${suffix}`, t: "✶" },
              { k: `ret-${suffix}`, t: "EASY 30-DAY RETURNS" },
              { k: `div4-${suffix}`, t: "✶" },
            ])
            .map(({ k, t }) => (
              <span key={k}>{t}</span>
            ))}
        </div>
        <style>
          {
            "@keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-33.333%); } }"
          }
        </style>
      </section>

      {/* ── FEATURED PRODUCTS ────────────────────────────────────────────── */}
      <section
        className="py-16 md:py-24 px-5 md:px-10 lg:px-20 max-w-screen-2xl mx-auto"
        data-ocid="home.section"
      >
        <FadeSection>
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="font-body text-[10px] tracking-[0.3em] text-gold mb-2">
                CURATED SELECTION
              </p>
              <h2 className="font-display text-3xl md:text-4xl">
                New Arrivals
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("shop")}
              className="hidden md:flex items-center gap-1.5 font-body text-xs tracking-[0.12em] text-muted-foreground hover:text-gold transition-colors gold-underline"
              data-ocid="home.link"
            >
              VIEW ALL <ChevronRight size={14} />
            </button>
          </div>
        </FadeSection>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={24} className="animate-spin text-gold" />
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products
              .slice(0, bp.isMobile ? 4 : bp.isTablet ? 6 : 8)
              .map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onAddToCart={onAddToCart}
                  index={i}
                />
              ))}
          </div>
        )}

        <FadeSection delay={0.2}>
          <div className="mt-10 text-center md:hidden">
            <button
              type="button"
              onClick={() => onNavigate("shop")}
              className="inline-flex items-center gap-2 font-body text-xs tracking-[0.15em] text-muted-foreground border-b border-border pb-0.5 hover:text-gold hover:border-gold transition-colors"
              data-ocid="home.link"
            >
              VIEW ALL PIECES <ArrowRight size={13} />
            </button>
          </div>
        </FadeSection>
      </section>

      {/* ── EDITORIAL SPLIT ──────────────────────────────────────────────── */}
      <section
        className="grid md:grid-cols-2 min-h-[60vh] md:min-h-[70vh]"
        data-ocid="home.section"
      >
        <FadeSection>
          <div className="relative h-64 md:h-full overflow-hidden">
            <img
              src="/assets/generated/lumiere-editorial.dim_800x1000.jpg"
              alt="LUMIÈRE Editorial"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-background/0 to-background/30" />
          </div>
        </FadeSection>
        <FadeSection delay={0.2}>
          <div className="flex flex-col justify-center px-8 py-12 md:px-16 bg-card h-full">
            <p className="font-body text-[10px] tracking-[0.3em] text-gold mb-4">
              THE STORY
            </p>
            <h2 className="font-display text-3xl md:text-4xl mb-6 leading-[1.1]">
              Dressed for
              <br />
              <em className="text-gold not-italic">Every Chapter</em>
            </h2>
            <p className="font-body text-sm text-muted-foreground leading-relaxed mb-8 max-w-sm">
              LUMIÈRE was founded on the belief that true luxury is not noise —
              it is quiet confidence. Our collections are designed to endure,
              season after season, wardrobe after wardrobe.
            </p>
            <button
              type="button"
              className="self-start inline-flex items-center gap-2 font-body text-xs tracking-[0.2em] text-foreground border-b border-gold pb-0.5 hover:text-gold transition-colors"
              data-ocid="home.link"
            >
              DISCOVER OUR ETHOS <ArrowRight size={13} />
            </button>
          </div>
        </FadeSection>
      </section>

      {/* ── TRUST STRIP ──────────────────────────────────────────────────── */}
      <FadeSection>
        <section
          className="py-12 px-5 md:px-10 border-t border-border"
          data-ocid="home.section"
        >
          <div className="max-w-screen-xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {[
              { title: "Free Shipping", desc: "On orders above ₹5,000" },
              { title: "Easy Returns", desc: "30-day hassle-free returns" },
              { title: "Authenticity", desc: "100% genuine luxury pieces" },
              { title: "Concierge", desc: "Personal styling assistance" },
            ].map(({ title, desc }) => (
              <div key={title} className="text-center">
                <div className="w-px h-6 bg-gold mx-auto mb-3" />
                <h4 className="font-display text-sm mb-1">{title}</h4>
                <p className="font-body text-[11px] text-muted-foreground">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </FadeSection>

      {/* ── FOOTER ───────────────────────────────────────────────────────── */}
      <footer className="border-t border-border mt-8 bg-card">
        <div className="max-w-screen-xl mx-auto px-5 md:px-10 py-12">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-10">
            <div className="col-span-2 md:col-span-1">
              <p className="font-display text-xl tracking-[0.2em] mb-3">
                LUMIÈRE
              </p>
              <p className="font-body text-[11px] text-muted-foreground leading-relaxed">
                Curated luxury fashion. Delivered with purpose.
              </p>
            </div>
            {[
              {
                heading: "Shop",
                links: ["New Arrivals", "Collections", "Outerwear", "Dresses"],
              },
              {
                heading: "About",
                links: ["Our Story", "Sustainability", "Press", "Careers"],
              },
              {
                heading: "Help",
                links: ["Shipping", "Returns", "Size Guide", "Contact"],
              },
              {
                heading: "Follow",
                links: ["Instagram", "Pinterest", "TikTok", "Newsletter"],
              },
            ].map(({ heading, links }) => (
              <div key={heading}>
                <p className="font-body text-[10px] tracking-[0.2em] text-gold mb-3">
                  {heading.toUpperCase()}
                </p>
                <ul className="flex flex-col gap-1.5">
                  {links.map((l) => (
                    <li key={l}>
                      <button
                        type="button"
                        className="font-body text-[11px] text-muted-foreground hover:text-foreground transition-colors gold-underline"
                      >
                        {l}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border/50 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="font-body text-[10px] text-muted-foreground tracking-wide">
              © {new Date().getFullYear()} LUMIÈRE. All rights reserved.
            </p>
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-[10px] text-muted-foreground hover:text-gold transition-colors"
            >
              Built with love using caffeine.ai
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
