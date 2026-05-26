"use client";

import DoomsdayBackground from "./doomsday-background";
import PopUpBackground from "./popup-background";
import LuxuryBackground from "./luxury-background";

export function CategoryBackgroundWrapper({ category }: { readonly category: string }) {
  if (category === "doomsday") return <DoomsdayBackground />;
  if (category === "popup") return <PopUpBackground />;
  if (category === "luxury") return <LuxuryBackground />;
  return null;
}
