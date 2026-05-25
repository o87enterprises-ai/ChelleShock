"use client";

import { NukeBackground } from "./nuke-background";

export function DoomsdayBgWrapper({ category }: { readonly category: string }) {
  if (category !== "doomsday") return null;
  return <NukeBackground />;
}
