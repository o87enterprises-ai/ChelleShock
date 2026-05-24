"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ShoppingBag } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/categories/doomsday", label: "Doomsday" },
  { href: "/categories/popup", label: "Pop Up" },
  { href: "/categories/luxury", label: "Luxury" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-black/40 backdrop-blur-md border-b border-white/10">
      <Link href="/" className="flex items-center gap-2 group">
        <span
          className="font-black text-xl uppercase tracking-tight"
          style={{
            background: "linear-gradient(135deg, #00ffcc, #ff006e)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Chelle Shock
        </span>
      </Link>

      <div className="flex items-center gap-6">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`text-sm font-medium transition-colors ${
              pathname === link.href || pathname.startsWith(link.href + "/")
                ? "text-[#FF6633]"
                : "text-gray-300 hover:text-white"
            }`}
          >
            {link.label}
          </Link>
        ))}
        <Link href="/categories/doomsday">
          <Button
            size="sm"
            className="bg-[#FF6633] hover:bg-[#FF7744] text-black font-semibold rounded-none"
          >
            <ShoppingBag className="w-4 h-4 mr-1" />
            Shop Now
          </Button>
        </Link>
      </div>
    </nav>
  );
}
