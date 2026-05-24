export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  details: string[];
  stripePriceId: string;
}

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
    stripePriceId: process.env.STRIPE_PRICE_1 ?? "price_placeholder_1",
  },
  {
    id: "2",
    name: "Instant Pop-Up Gazebo",
    price: 899,
    image:
      "https://images.unsplash.com/photo-1563911302283-d2bc129e7570?w=800&h=600&fit=crop",
    description:
      "3×3m pop-up gazebo, perfect for markets, garden parties, or outdoor events.",
    details: [
      "3×3m footprint",
      "One-person setup in 60 seconds",
      "Powder-coated steel frame",
      "Removable side panels included",
      "Carry bag with wheels",
    ],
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
      "Fits 2–3 adults",
    ],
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
      "4.5×4.5m floor space",
      "Full-zip screened walls",
      "Panoramic mesh windows",
      "Integrated LED light strip",
      "Includes ground cloth and stakes",
    ],
    stripePriceId: process.env.STRIPE_PRICE_4 ?? "price_placeholder_4",
  },
];

export function getProduct(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
