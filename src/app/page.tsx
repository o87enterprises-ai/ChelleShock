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
          <h2 className="heading-xl text-neon-yellow text-shadow-neon mb-10 uppercase">
            Peace of Mind in Uncertain Times
          </h2>
          <p className="body-lg text-neon-yellow max-w-2xl mx-auto font-bold uppercase tracking-wide">
            Prefabricated pop-up houses that unfold in minutes. Browse our
            curated collection and start your next adventure today.
          </p>
        </div>
      </section>

      {/* Shop — category cards */}
      <section className="relative z-20 bg-gray-950/85 backdrop-blur-sm pt-12 pb-14 px-4 md:pt-16 md:pb-20 md:px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-center mb-14 text-sm tracking-[0.25em] uppercase font-heading text-neon-yellow/80">
            Explore Collections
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
                    <h3 className="heading-sm mb-2 text-neon-yellow uppercase">
                      {c.title}
                    </h3>
                    <p className="body-sm mb-4 text-neon-yellow/90">{c.desc}</p>
                    <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#FF6633] group-hover:text-[#FF6633]/80 transition-colors font-heading">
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
          <p className="text-center mb-16 text-sm tracking-[0.25em] uppercase font-heading text-neon-yellow/80">
            What Adventurers Say
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="bg-white/[0.03] border border-white/[0.08] p-8 text-left hover:bg-white/[0.05] transition-colors"
              >
                <p className="body-md text-accent mb-6 text-neon-yellow/90">&ldquo;{t.quote}&rdquo;</p>
                <div>
                  <p className="font-bold body-sm text-neon-yellow uppercase tracking-wider font-heading">{t.name}</p>
                  <p className="body-sm mt-1 text-neon-yellow/60 text-xs italic font-serif">{t.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-20 bg-black/75 backdrop-blur-sm pt-14 pb-14 px-4 md:pt-20 md:pb-20 md:px-6 text-center border-t border-white/[0.08]">
        <div className="max-w-2xl mx-auto">
          <h2 className="heading-lg mb-6 text-white uppercase tracking-tight">
            Ready to be shocked?
          </h2>
          <p className="body-md mb-10 text-white/60 max-w-lg mx-auto">
            Free shipping on orders over $500. 30-day hassle-free returns. Join the revolution in alternative housing.
          </p>
          <Link href="/categories/doomsday">
            <Button
              size="lg"
              variant="outline"
              className="border-[#FF6633] text-[#FF6633] hover:bg-[#FF6633] hover:text-black font-bold text-sm px-12 py-6 rounded-none tracking-widest uppercase transition-all duration-300 font-heading"
            >
              Shop the Collection
            </Button>
          </Link>
        </div>
      </section>

    </main>
  );
}
