"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

function CheckoutRedirect() {
  const params = useSearchParams();
  const productId = params.get("productId");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) {
      setError("No product selected.");
      return;
    }

    fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    })
      .then((res) => res.json())
      .then((data: { url?: string; error?: string }) => {
        if (data.url) {
          window.location.href = data.url;
        } else {
          setError(data.error ?? "Something went wrong.");
        }
      })
      .catch(() => setError("Network error. Please try again."));
  }, [productId]);

  if (error) {
    return (
      <div className="text-center">
        <p className="text-red-400 text-lg mb-4">{error}</p>
        <a href="/products" className="text-cyan-400 hover:underline text-sm">
          Return to shop
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 text-gray-300">
      <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      <p className="text-lg">Redirecting to secure checkout…</p>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
      <Suspense
        fallback={
          <div className="flex flex-col items-center gap-4 text-gray-300">
            <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
            <p className="text-lg">Loading…</p>
          </div>
        }
      >
        <CheckoutRedirect />
      </Suspense>
    </div>
  );
}
