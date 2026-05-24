import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";

export const metadata = {
  title: "Order Confirmed — Chelle Shock",
};

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 text-white">
      <div className="text-center max-w-md">
        <CheckCircle className="w-16 h-16 text-cyan-400 mx-auto mb-6" />
        <h1 className="text-4xl font-bold mb-3">You&apos;re all set!</h1>
        <p className="text-gray-400 mb-8 leading-relaxed">
          Your order is confirmed. You&apos;ll receive a confirmation email
          shortly with your shipping details. Get ready to be shocked.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/products">
            <Button className="bg-cyan-500 hover:bg-cyan-400 text-black font-semibold">
              Shop More
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline" className="border-white/20 text-gray-300 hover:text-white">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
