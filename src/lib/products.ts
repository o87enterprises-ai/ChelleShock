export type Category = "doomsday" | "popup" | "luxury";

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  images?: string[];
  description: string;
  details: string[];
  category: Category;
  stripePriceId: string;
}

export const categories: { slug: Category; label: string }[] = [
  { slug: "doomsday", label: "Doomsday" },
  { slug: "popup", label: "Pop Up" },
  { slug: "luxury", label: "Luxury" },
];

export const products: Product[] = [
  {
    id: "1",
    name: "Pop-Up Cabin Tent",
    price: 1299,
    image:
      "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=800&h=600&fit=crop",
    description:
      "Spacious two-room pop-up cabin with UV-protective flysheet. Perfect for family camping adventures.",
    details: [
      "Two-room layout with divider",
      "UV50+ protective flysheet",
      "Sets up in under 10 minutes",
      "Sleeps 6 comfortably",
      "Waterproof rating: 3000mm HH",
    ],
    category: "popup",
    stripePriceId: process.env.STRIPE_PRICE_1 ?? "price_placeholder_1",
  },
  {
    id: "2",
    name: "Instant Pop-Up Gazebo",
    price: 899,
    image:
      "https://images.unsplash.com/photo-1563911302283-d2bc129e7570?w=800&h=600&fit=crop",
    description:
      "3x3m pop-up gazebo, perfect for markets, garden parties, or outdoor events.",
    details: [
      "3x3m footprint",
      "One-person setup in 60 seconds",
      "Powder-coated steel frame",
      "Removable side panels included",
      "Carry bag with wheels",
    ],
    category: "popup",
    stripePriceId: process.env.STRIPE_PRICE_2 ?? "price_placeholder_2",
  },
  {
    id: "3",
    name: "Pop-Up Beach Tent",
    price: 59,
    image:
      "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=800&h=600&fit=crop",
    description:
      "Lightweight UV50+ beach shelter that springs open in seconds. The ultimate sun escape.",
    details: [
      "UV50+ sun protection",
      "Automatic spring-open design",
      "Sand pockets for anchoring",
      "Folds flat into carry bag",
      "Fits 2-3 adults",
    ],
    category: "popup",
    stripePriceId: process.env.STRIPE_PRICE_3 ?? "price_placeholder_3",
  },
  {
    id: "4",
    name: "Deluxe Pop-Up Dining Shelter",
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1537905569824-f89e2e1f2f1e?w=800&h=600&fit=crop",
    description:
      "Large screened dining shelter with panoramic mesh windows. Keep the bugs out, let the views in.",
    details: [
      "4.5x4.5m floor space",
      "Full-zip screened walls",
      "Panoramic mesh windows",
      "Integrated LED light strip",
      "Includes ground cloth and stakes",
    ],
    category: "popup",
    stripePriceId: process.env.STRIPE_PRICE_4 ?? "price_placeholder_4",
  },
  {
    id: "5",
    name: "Modular 20ft Steel Container House",
    price: 4999,
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop",
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?w=800&h=600&fit=crop",
    ],
    description:
      "Prefabricated modular 20ft steel container house built for off-grid survival. Fully insulated, weatherproof, and ready for rapid deployment in any environment. Designed for long-term habitation in extreme conditions.",
    details: [
      "20ft standard container size (6058 x 2438 x 2896mm)",
      "Heavy-duty galvanized steel frame",
      "Sandwich panel walls with EPS/rock wool insulation",
      "Integrated electrical wiring and plumbing channels",
      "Anti-seismic Grade 8 rated structure",
      "Wind resistance up to 120 km/h",
      "Flat-pack design for easy transport",
      "Assembles in under 4 hours with basic tools",
      "Modular — stackable and expandable",
      "50-year structural lifespan",
    ],
    category: "doomsday",
    stripePriceId: process.env.STRIPE_PRICE_5 ?? "price_placeholder_5",
  },
];

export function getProduct(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getProductsByCategory(category: Category): Product[] {
  return products.filter((p) => p.category === category);
}
