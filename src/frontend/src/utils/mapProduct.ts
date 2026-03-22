import type { Product as BackendProduct } from "@/backend";
import type { Product as FrontendProduct } from "@/data/products";

export function mapBackendProduct(p: BackendProduct): FrontendProduct {
  return {
    id: p.id.toString(),
    name: p.name,
    brand: "LUMIÈRE",
    price: Number(p.price),
    originalPrice: p.originalPrice > 0 ? Number(p.originalPrice) : undefined,
    image:
      p.images[0] ?? "/assets/generated/lumiere-product-blazer.dim_600x750.jpg",
    category: p.category,
    sizes: p.sizes,
    description: p.description,
    isNew: p.isNew,
    tag: p.isTrending ? "Trending" : undefined,
  };
}
