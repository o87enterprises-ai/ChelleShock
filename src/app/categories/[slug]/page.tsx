import { notFound } from "next/navigation";
import { categories, getProductsByCategory, type Category } from "@/lib/products";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CategoryBackgroundWrapper } from "@/components/ui/category-background-wrapper";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  return {
    title: category ? `${category.label} — Chelle Shock` : "Not Found",
    description: category
      ? `Browse our ${category.label} collection of pop-up homes and shelters.`
      : undefined,
  };
}

const categoryDescriptions: Record<Category, string> = {
  doomsday:
    "Fortified shelters and container homes engineered for off-grid survival and extreme conditions.",
  popup:
    "Lightweight pop-up structures that deploy in minutes — perfect for camping, events, and the outdoors.",
  luxury:
    "Premium prefabricated homes with high-end finishes and modern design for elevated living.",
};

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const categoryProducts = getProductsByCategory(category.slug);

  return (
    <>
    <CategoryBackgroundWrapper category={category.slug} />
    <div className={`relative z-10 min-h-screen text-white pt-20 pb-12 px-4 md:pt-24 md:pb-16 ${
      (category.slug === "doomsday" || category.slug === "popup" || category.slug === "luxury") 
      ? "bg-transparent" 
      : "bg-gray-950"
    }`}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 md:mb-14">
          <p
            className="text-xs tracking-[0.08em] uppercase font-mono mb-4"
            style={{ color: "#708090" }}
          >
            Collection
          </p>
          <h1
            className="font-light mb-4"
            style={{
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              letterSpacing: "-0.03em",
              lineHeight: "1.1",
              color: "#F0E6D6",
            }}
          >
            {category.label}
          </h1>
          <p className="text-base max-w-xl mx-auto" style={{ color: "#708090", lineHeight: "1.7" }}>
            {categoryDescriptions[category.slug]}
          </p>
        </div>

        {/* Category navigation */}
        <div className="flex items-center justify-center gap-2 md:gap-4 mb-8 md:mb-12 flex-wrap">
          {categories.map((c) => (
            <Link key={c.slug} href={`/categories/${c.slug}`}>
              <Button
                variant={c.slug === category.slug ? "default" : "outline"}
                className={
                  c.slug === category.slug
                    ? "bg-[#FF6633] hover:bg-[#FF7744] text-black font-medium rounded-none tracking-wide uppercase text-sm"
                    : "border-white/20 text-gray-300 hover:border-[#FF6633] hover:text-[#FF6633] rounded-none tracking-wide uppercase text-sm"
                }
              >
                {c.label}
              </Button>
            </Link>
          ))}
        </div>

        {/* Product grid */}
        {categoryProducts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-lg" style={{ color: "#708090" }}>
              Coming soon — new listings are added regularly.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {categoryProducts.map((product) => (
              <Card
                key={product.id}
                className="bg-white/5 border border-white/[0.08] hover:border-[#FF6633]/30 transition-colors overflow-hidden group"
              >
                <CardHeader className="p-0">
                  <div className="relative overflow-hidden h-56">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  </div>
                </CardHeader>
                <CardContent className="p-5">
                  <h2
                    className="text-lg font-medium mb-2"
                    style={{ color: "#F0E6D6", letterSpacing: "-0.01em" }}
                  >
                    {product.name}
                  </h2>
                  <p
                    className="text-sm line-clamp-2 mb-4"
                    style={{ color: "#708090", lineHeight: "1.6" }}
                  >
                    {product.description}
                  </p>
                  <p className="text-2xl font-bold" style={{ color: "#FF6633" }}>
                    ${product.price.toLocaleString()}
                  </p>
                </CardContent>
                <CardFooter className="p-5 pt-0">
                  <Link href={`/products/${product.id}`} className="w-full">
                    <Button className="w-full bg-[#FF6633] hover:bg-[#FF7744] text-black font-medium rounded-none tracking-wide uppercase">
                      View Details
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
    </>
  );
}
