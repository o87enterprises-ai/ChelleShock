import { HeroSection } from "@/components/ui/horizon-hero-section";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const categoryCards = [
  {
    title: "Doomsday",
    desc: "Fortified shelters and container homes engineered for off-grid survival and extreme conditions.",
    img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&h=400&fit=crop",
    href: "/categories/doomsday",
  },
  {
    title: "Pop Up",
    desc: "Lightweight structures that deploy in minutes — perfect for camping, events, and the outdoors.",
    img: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&h=400&fit=crop",
    href: "/categories/popup",
  },
  {
    title: "Luxury",
    desc: "Premium prefabricated homes with high-end finishes and modern design for elevated living.",
    img: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=600&h=400&fit=crop",
    href: "/categories/luxury",
  },
];

const testimonials = [
  {
    quote: "Set it up solo in 8 minutes. My neighbours thought I hired a contractor.",
    name: "Jamie R.",
    title: "Outdoor Enthusiast",
  },
  {
    quote: "Used it at our market stall every weekend for a year. Still going strong.",
    name: "Priya M.",
    title: "Small Business Owner",
  },
  {
    quote: "The beach tent is genuinely the best purchase I made this summer.",
    name: "Carlos V.",
    title: "Surfer & Camper",
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen bg-black text-white overflow-x-hidden">
      {/* 3D Hero */}
      <HeroSection />

      {/* CTA section */}
      <section className="relative z-20 bg-black/75 backdrop-blur-sm pt-16 pb-14 px-4 md:pt-28 md:pb-24 md:px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <h2
            className="font-light mb-8"
            style={{
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              letterSpacing: "-0.03em",
              lineHeight: "1.1",
              color: "#F0E6D6",
            }}
          >
            Peace of Mind in Uncertain Times
          </h2>
          <p className="text-base" style={{ color: "#708090", lineHeight: "1.7", maxWidth: "50ch", margin: "0 auto" }}>
            Prefabricated pop-up houses that unfold in minutes. Browse our
            curated collection and start your next adventure today.
          </p>
        </div>
      </section>

      {/* Shop — category cards */}
      <section className="relative z-20 bg-gray-950/85 backdrop-blur-sm pt-12 pb-14 px-4 md:pt-16 md:pb-20 md:px-6">
        <div className="max-w-6xl mx-auto">
          <p
            className="text-center mb-14 text-xs tracking-[0.08em] uppercase font-mono"
            style={{ color: "#708090" }}
          >
            Shop
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {categoryCards.map((c) => (
              <Link key={c.title} href={c.href} className="group">
                <div className="bg-white/5 border border-white/[0.08] overflow-hidden hover:border-[#FF6633]/30 transition-colors">
                  <div className="relative overflow-hidden h-48">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.img}
                      alt={c.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-medium mb-2" style={{ color: "#F0E6D6", letterSpacing: "-0.01em" }}>
                      {c.title}
                    </h3>
                    <p className="text-sm mb-4" style={{ color: "#708090", lineHeight: "1.6" }}>{c.desc}</p>
                    <span className="text-sm font-medium uppercase tracking-wide" style={{ color: "#FF6633" }}>
                      Browse Collection
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-20 bg-black/80 backdrop-blur-sm pt-16 pb-14 px-4 md:pt-28 md:pb-24 md:px-6">
        <div className="max-w-5xl mx-auto text-center">
          <p
            className="text-xs tracking-[0.08em] uppercase font-mono mb-16"
            style={{ color: "#708090" }}
          >
            What Adventurers Say
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="bg-white/[0.03] border border-white/[0.08] p-6 text-left"
              >
                <p className="text-base italic mb-5" style={{ color: "#F0E6D6", lineHeight: "1.6" }}>&ldquo;{t.quote}&rdquo;</p>
                <p className="font-medium text-sm" style={{ color: "#F0E6D6" }}>{t.name}</p>
                <p className="text-xs mt-1" style={{ color: "#708090" }}>{t.title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-20 bg-black/75 backdrop-blur-sm pt-14 pb-14 px-4 md:pt-20 md:pb-20 md:px-6 text-center border-t border-white/[0.08]">
        <div className="max-w-2xl mx-auto">
          <h2
            className="font-light mb-5"
            style={{
              fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
              letterSpacing: "-0.02em",
              lineHeight: "1.15",
              color: "#F0E6D6",
            }}
          >
            Ready to be shocked?
          </h2>
          <p className="text-sm mb-10" style={{ color: "#708090", lineHeight: "1.6" }}>
            Free shipping on orders over $500. 30-day hassle-free returns.
          </p>
          <Link href="/categories/doomsday">
            <Button
              size="lg"
              variant="outline"
              className="border-[#FF6633] text-[#FF6633] hover:bg-[#FF6633] hover:text-black font-medium text-base px-10 rounded-none tracking-wide uppercase"
            >
              Shop the Collection
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
