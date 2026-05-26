import LuxuryBackground from "@/components/ui/luxury-background";

export default function LuxuryPage() {
  return (
    <>
      <LuxuryBackground />
      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center text-white">
        <h1 className="text-5xl font-bold mb-8 drop-shadow-lg text-[#F0E6D6]">LUXURY SHELTERS</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl px-4">
          <div className="bg-black/40 p-6 rounded-xl backdrop-blur-sm border border-white/20 hover:border-[#F0E6D6]/50 transition-colors">
            <h2 className="text-2xl mb-2 font-bold text-[#F0E6D6]">Penthouse Vault</h2>
            <p className="text-gray-300">Sky‑high refuge with panoramic views. Ultimate security meets high-rise elegance.</p>
          </div>
          <div className="bg-black/40 p-6 rounded-xl backdrop-blur-sm border border-white/20 hover:border-[#F0E6D6]/50 transition-colors">
            <h2 className="text-2xl mb-2 font-bold text-[#F0E6D6]">Diamond Suite</h2>
            <p className="text-gray-300">Underground luxury with spa & pool. A fortress of comfort deep beneath the city.</p>
          </div>
          <div className="bg-black/40 p-6 rounded-xl backdrop-blur-sm border border-white/20 hover:border-[#F0E6D6]/50 transition-colors">
            <h2 className="text-2xl mb-2 font-bold text-[#F0E6D6]">The Apex</h2>
            <p className="text-gray-300">Exclusive high‑rise escape pod. Rapid evacuation for the modern executive.</p>
          </div>
        </div>
      </main>
    </>
  );
}
