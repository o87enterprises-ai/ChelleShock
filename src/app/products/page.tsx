import { products } from "@/lib/products";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const metadata = {
  title: "Shop — Chelle Shock",
  description: "Browse our full collection of pop-up houses, tents, and shelters.",
};

export default function ProductsPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white pt-20 pb-12 px-4 md:pt-24 md:pb-16">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-3">Pop-Up Houses & Shelters</h1>
          <p className="text-gray-400">
            Every structure ships flat and sets up in minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <Card
              key={product.id}
              className="bg-gray-900 border-gray-800 hover:border-cyan-500/50 transition-colors overflow-hidden group"
            >
              <CardHeader className="p-0">
                <div className="relative overflow-hidden h-52">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent" />
                </div>
              </CardHeader>
              <CardContent className="p-4">
                <h2 className="text-lg font-semibold text-white">{product.name}</h2>
                <p className="text-gray-400 text-sm mt-1 line-clamp-2">
                  {product.description}
                </p>
                <p className="text-2xl font-bold mt-3 text-cyan-400">
                  ${product.price.toLocaleString()}
                </p>
              </CardContent>
              <CardFooter className="p-4 pt-0">
                <Link href={`/products/${product.id}`} className="w-full">
                  <Button className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-semibold">
                    View & Book
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
