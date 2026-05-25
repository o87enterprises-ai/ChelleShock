import type { Metadata } from "next";
import { UniverseBackground } from "@/components/ui/universe-background";
import { AdminSidebar } from "@/components/ui/admin-sidebar";

export const metadata: Metadata = {
  title: "Admin Dashboard — Chelle Shock",
  description: "Manage products, orders, and users",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <UniverseBackground />
      <div className="relative z-10 flex h-screen overflow-hidden">
        <AdminSidebar />
        <main className="flex-1 overflow-y-auto p-4 pt-16 md:p-8 md:pt-8">
          {children}
        </main>
      </div>
    </>
  );
}
