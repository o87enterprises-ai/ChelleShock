import DoomsdayBackground from "@/components/ui/doomsday-background";

export default function DoomsdayPage() {
  return (
    <>
      <DoomsdayBackground />
      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center text-white">
        <h1 className="text-5xl font-bold mb-8 text-[#FF6633]">DOOMSDAY SHELTERS</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl px-4">
          {/* Placeholder product cards */}
          <div className="bg-black/50 p-6 rounded-xl backdrop-blur-sm border border-white/10 hover:border-[#FF6633]/50 transition-colors">
            <h2 className="text-2xl mb-2 font-bold">Bunker Alpha</h2>
            <p className="text-gray-300">Underground luxury shelter, 200 sqm. Reinforced concrete walls and independent air filtration.</p>
          </div>
          <div className="bg-black/50 p-6 rounded-xl backdrop-blur-sm border border-white/10 hover:border-[#FF6633]/50 transition-colors">
            <h2 className="text-2xl mb-2 font-bold">Blast Shield</h2>
            <p className="text-gray-300">Personal radiation protection kit. Includes Geiger counter and emergency lead-lined canopy.</p>
          </div>
          <div className="bg-black/50 p-6 rounded-xl backdrop-blur-sm border border-white/10 hover:border-[#FF6633]/50 transition-colors">
            <h2 className="text-2xl mb-2 font-bold">Escape Pod</h2>
            <p className="text-gray-300">One‑person rapid exfiltration unit. Rapid deployment and multi-terrain capability.</p>
          </div>
        </div>
      </main>
    </>
  );
}
