import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

const mockProducts = [
  { id: 1, name: "Modular 20ft Steel Container House", price: "$12,999", stock: 5, status: "Active" },
  { id: 2, name: "Pop-Up Cabin Tent", price: "$1,299", stock: 18, status: "Active" },
  { id: 3, name: "Instant Pop-Up Gazebo", price: "$899", stock: 24, status: "Active" },
  { id: 4, name: "Pop-Up Beach Tent", price: "$59", stock: 112, status: "Active" },
  { id: 5, name: "Deluxe Pop-Up Dining Shelter", price: "$1,499", stock: 2, status: "Low Stock" },
];

export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Products</h2>
        <Button size="sm" className="bg-cyan-500 hover:bg-cyan-400 text-black gap-2">
          <Plus className="w-4 h-4" /> Add Product
        </Button>
      </div>
      <div className="grid gap-4">
        {mockProducts.map((product) => (
          <Card key={product.id} className="bg-white/5 border-white/10 backdrop-blur-md">
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <h3 className="font-semibold">{product.name}</h3>
                <p className="text-sm text-gray-400">
                  {product.price} — Stock: {product.stock}
                </p>
              </div>
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  product.status === "Active"
                    ? "bg-green-500/20 text-green-400"
                    : "bg-red-500/20 text-red-400"
                }`}
              >
                {product.status}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
