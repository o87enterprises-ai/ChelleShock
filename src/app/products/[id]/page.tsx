import { notFound } from "next/navigation";
import { getProduct, products } from "@/lib/products";
import { Button } from "@/components/ui/button";
import { ImageGallery } from "@/components/ui/image-gallery";
import Link from "next/link";
import { CheckCircle, ArrowLeft } from "lucide-react";
import { CategoryBackgroundWrapper } from "@/components/ui/category-background-wrapper";

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  return {
    title: product ? `${product.name} — Chelle Shock` : "Not Found",
  };
}

export default async function ProductDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();

  const galleryImages = product.images ?? [product.image];

  return (
    <>
    <CategoryBackgroundWrapper category={product.category} />
    <div className={`relative z-10 min-h-screen text-white pt-20 pb-12 px-4 md:pt-24 md:pb-16 ${
      (product.category === "doomsday" || product.category === "popup" || product.category === "luxury") 
      ? "bg-transparent" 
      : "bg-gray-950"
    }`}>
      <div className="max-w-5xl mx-auto">
        <Link
          href={`/categories/${product.category}`}
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 md:mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shop
        </Link>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">
          {/* Image Gallery */}
          <div className="w-full lg:w-1/2">
            <ImageGallery images={galleryImages} alt={product.name} />
          </div>

          {/* Details */}
          <div className="flex-1 flex flex-col justify-between">
            <div>
              <h1 className="heading-md md:heading-lg mb-4 text-white uppercase tracking-tight font-avenir-bold">
                {product.name}
              </h1>
              <p className="body-md text-gray-400 mb-10 leading-relaxed">
                {product.description}
              </p>

              <ul className="space-y-4 mb-12">
                {product.details.map((detail) => (
                  <li key={detail} className="flex items-center gap-3 body-sm text-gray-300">
                    <CheckCircle className="w-4 h-4 text-[#FF6633] shrink-0" />
                    {detail}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-white/10 pt-10">
              <p className="text-5xl md:text-6xl font-avenir-bold text-[#FF6633] mb-10 tracking-tight">
                ${product.price.toLocaleString()}
              </p>
              <div className="flex gap-4">
                <Link href={`/checkout?productId=${product.id}`} className="flex-1">
                  <Button
                    size="lg"
                    className="w-full bg-[#FF6633] hover:bg-[#FF7744] text-black font-avenir-bold text-base py-8 rounded-none tracking-[0.2em] uppercase transition-all duration-300"
                  >
                    Proceed to Checkout
                  </Button>
                </Link>
              </div>
              <p className="text-[10px] tracking-[0.3em] font-avenir-bold text-gray-500 mt-6 text-center uppercase opacity-60">
                Free shipping on this order · 30-day returns
              </p>
            </div>
          </div>


        </div>
      </div>
    </div>
    </>
  );
}
