"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ShoppingCart, Users, BarChart3, Settings, Menu, X } from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const linkClasses = (href: string) => {
    const active = pathname === href;
    return `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      active
        ? "text-white bg-white/15"
        : "text-gray-300 hover:text-white hover:bg-white/10"
    }`;
  };

  const sidebarContent = (
    <>
      <div className="p-6 border-b border-white/10">
        <Link href="/">
          <img
            src="/images/chelleshock-landing-logo.png"
            alt="Chelle Shock"
            className="h-10 w-auto object-contain mb-1"
          />
        </Link>
        <p className="text-xs text-gray-400 mt-1">Admin Panel</p>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={linkClasses(item.href)}
            >
              <Icon className="w-5 h-5 text-cyan-400" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-white/10">
        <Link href="/" className="text-xs text-gray-500 hover:text-cyan-400">
          &larr; Back to site
        </Link>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg p-2 text-white"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle admin menu"
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile overlay */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar - mobile */}
      <aside
        className={`md:hidden fixed inset-y-0 left-0 z-40 w-64 bg-black/80 backdrop-blur-lg border-r border-white/10 flex flex-col transform transition-transform ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Sidebar - desktop */}
      <aside className="hidden md:flex w-64 bg-black/60 backdrop-blur-lg border-r border-white/10 flex-col shrink-0">
        {sidebarContent}
      </aside>
    </>
  );
}
