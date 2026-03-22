export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  tag?: string;
  sizes: string[];
  description: string;
  isNew?: boolean;
}

export const products: Product[] = [
  {
    id: "p1",
    name: "Noir Velvet Blazer",
    brand: "LUMIÈRE",
    price: 12999,
    image: "/assets/generated/lumiere-product-blazer.dim_600x750.jpg",
    category: "Outerwear",
    tag: "Bestseller",
    sizes: ["XS", "S", "M", "L", "XL"],
    description:
      "Structured noir velvet blazer with peak lapels and a boxy silhouette. Crafted from Italian velvet with a fully lined interior.",
    isNew: false,
  },
  {
    id: "p2",
    name: "Ivory Silk Slip Dress",
    brand: "LUMIÈRE",
    price: 8499,
    originalPrice: 10999,
    image: "/assets/generated/lumiere-product-dress.dim_600x750.jpg",
    category: "Dresses",
    tag: "Sale",
    sizes: ["XS", "S", "M", "L"],
    description:
      "Bias-cut ivory silk slip dress with adjustable spaghetti straps and a cowl neckline. A timeless evening essential.",
    isNew: false,
  },
  {
    id: "p3",
    name: "Obsidian Trench Coat",
    brand: "LUMIÈRE",
    price: 24999,
    image: "/assets/generated/lumiere-product-trench.dim_600x750.jpg",
    category: "Outerwear",
    sizes: ["S", "M", "L", "XL"],
    description:
      "Double-breasted obsidian trench coat in water-resistant wool-gabardine. Belt-cinched waist and storm flap detailing.",
    isNew: true,
  },
  {
    id: "p4",
    name: "Gold Mesh Evening Gown",
    brand: "LUMIÈRE",
    price: 39999,
    image: "/assets/generated/lumiere-product-gown.dim_600x750.jpg",
    category: "Eveningwear",
    tag: "Exclusive",
    sizes: ["XS", "S", "M"],
    description:
      "Floor-length gold metallic mesh evening gown with hand-beaded bodice and a dramatic open back. Limited edition.",
    isNew: true,
  },
  {
    id: "p5",
    name: "Champagne Cashmere Sweater",
    brand: "LUMIÈRE",
    price: 15999,
    image: "/assets/generated/lumiere-product-sweater.dim_600x750.jpg",
    category: "Knitwear",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    description:
      "Relaxed-fit champagne pure cashmere sweater in a deep-rib knit. Sourced from Inner Mongolia, 12-gauge weight.",
    isNew: false,
  },
  {
    id: "p6",
    name: "Midnight Satin Midi Skirt",
    brand: "LUMIÈRE",
    price: 9999,
    image: "/assets/generated/lumiere-product-skirt.dim_600x750.jpg",
    category: "Bottoms",
    sizes: ["XS", "S", "M", "L"],
    description:
      "High-waisted midnight satin midi skirt with a subtle A-line flare and invisible side zip. Fully lined.",
    isNew: false,
  },
];

export const categories = [
  "All",
  "Outerwear",
  "Dresses",
  "Eveningwear",
  "Knitwear",
  "Bottoms",
];
