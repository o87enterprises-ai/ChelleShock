import { HeroSection } from "@/components/ui/horizon-hero-section";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Zap, Shield, Package } from "lucide-react";

const features = [
  {
    title: "Quick Setup",
    desc: "Pop-up in under 10 minutes with no tools required.",
    img: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&h=400&fit=crop",
    icon: Zap,
  },
  {
    title: "Durable Materials",
    desc: "Weather-resistant fabrics and sturdy aluminium frames built to last.",
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=400&fit=crop",
    icon: Shield,
  },
  {
    title: "Portable Design",
    desc: "Fits in a standard car trunk — perfect for camping or events.",
    img: "https://images.unsplash.com/photo-1508873696983-2dfd5898f08b?w=600&h=400&fit=crop",
    icon: Package,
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

      {/* CTA section — generous space, editorial pacing */}
      <section className="relative z-20 bg-black/75 backdrop-blur-sm pt-28 pb-24 px-6 text-center">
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
          <p className="text-base mb-12" style={{ color: "#708090", lineHeight: "1.7", maxWidth: "50ch", margin: "0 auto 3rem" }}>
            Prefabricated pop-up houses that unfold in minutes. Browse our
            curated collection and start your next adventure today.
          </p>
          <Link href="/products">
            <Button
              size="lg"
              className="bg-[#FF6633] hover:bg-[#FF7744] text-black font-medium text-base px-10 py-6 rounded-none tracking-wide uppercase"
            >
              Explore Pop-Up Houses
            </Button>
          </Link>
        </div>
      </section>

      {/* Feature cards — tighter spacing, compressed rhythm */}
      <section className="relative z-20 bg-gray-950/85 backdrop-blur-sm pt-16 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <p
            className="text-center mb-14 text-xs tracking-[0.08em] uppercase font-mono"
            style={{ color: "#708090" }}
          >
            Why Chelle Shock
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-white/5 border border-white/[0.08] overflow-hidden hover:border-[#FF6633]/30 transition-colors group"
                >
                  <div className="relative overflow-hidden h-48">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={f.img}
                      alt={f.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <Icon className="w-5 h-5" style={{ color: "#FF6633" }} />
                      <h3 className="text-lg font-medium" style={{ color: "#F0E6D6", letterSpacing: "-0.01em" }}>{f.title}</h3>
                    </div>
                    <p className="text-sm" style={{ color: "#708090", lineHeight: "1.6" }}>{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials — generous spacing, release after compression */}
      <section className="relative z-20 bg-black/80 backdrop-blur-sm pt-28 pb-24 px-6">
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

      {/* Final CTA — tight, compressed, deliberate tension */}
      <section className="relative z-20 bg-black/75 backdrop-blur-sm pt-20 pb-20 px-6 text-center border-t border-white/[0.08]">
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
          <Link href="/products">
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
