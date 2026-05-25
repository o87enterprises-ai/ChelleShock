"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useState } from "react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/categories/doomsday", label: "Doomsday" },
  { href: "/categories/popup", label: "Pop Up" },
  { href: "/categories/luxury", label: "Luxury" },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/40 backdrop-blur-md border-b border-white/10">
      <div className="flex items-center justify-between px-4 py-3 md:px-6 md:py-4">
        <Link href="/" className="flex items-center gap-2 group">
          <span
            className="font-black text-lg md:text-xl uppercase tracking-tight"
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

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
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
          <Link
            href="/admin"
            className="text-xs text-gray-500 hover:text-cyan-400 transition-colors border border-white/10 px-2 py-1 rounded"
          >
            Admin
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-white p-1"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-black/95 backdrop-blur-md border-t border-white/10 px-4 pb-4 pt-2 flex flex-col gap-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`text-base font-medium py-2 transition-colors ${
                pathname === link.href || pathname.startsWith(link.href + "/")
                  ? "text-[#FF6633]"
                  : "text-gray-300"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/categories/doomsday" onClick={() => setMenuOpen(false)}>
            <Button className="w-full bg-[#FF6633] hover:bg-[#FF7744] text-black font-semibold rounded-none mt-1">
              <ShoppingBag className="w-4 h-4 mr-1" />
              Shop Now
            </Button>
          </Link>
          <Link
            href="/admin"
            onClick={() => setMenuOpen(false)}
            className="text-sm text-gray-500 hover:text-cyan-400 transition-colors py-2"
          >
            Admin Dashboard
          </Link>
        </div>
      )}
    </nav>
  );
}
