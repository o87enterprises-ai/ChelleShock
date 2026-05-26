import PopUpBackground from "@/components/ui/popup-background";

export default function PopUpPage() {
  return (
    <>
      <PopUpBackground />
      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center text-white">
        <h1 className="text-5xl font-bold mb-8 drop-shadow-lg text-[#50e3c2]">POP‑UP SHELTERS</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl px-4">
          <div className="bg-black/40 p-6 rounded-xl backdrop-blur-sm border border-white/20 hover:border-[#50e3c2]/50 transition-colors">
            <h2 className="text-2xl mb-2 font-bold">Forest Cabin</h2>
            <p className="text-gray-200">Deployable 2‑room shelter in minutes. Ideal for rapid off-grid setup and nature retreats.</p>
          </div>
          <div className="bg-black/40 p-6 rounded-xl backdrop-blur-sm border border-white/20 hover:border-[#50e3c2]/50 transition-colors">
            <h2 className="text-2xl mb-2 font-bold">Eco‑Pod</h2>
            <p className="text-gray-200">Solar‑powered with water filtration. Sustainable living anywhere the sun shines.</p>
          </div>
          <div className="bg-black/40 p-6 rounded-xl backdrop-blur-sm border border-white/20 hover:border-[#50e3c2]/50 transition-colors">
            <h2 className="text-2xl mb-2 font-bold">Nomad Base</h2>
            <p className="text-gray-200">Lightweight frame, all‑weather skin. The ultimate companion for modern digital nomads.</p>
          </div>
        </div>
      </main>
    </>
  );
}
