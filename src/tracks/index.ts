import type { Track } from "@/lib/judge";

import { empleabilidad } from "./empleabilidad";
import { justicia } from "./justicia";
import { reconstruccion } from "./reconstruccion";
import { transparencia } from "./transparencia";

export const tracks: Track[] = [justicia, transparencia, reconstruccion, empleabilidad];

export function trackById(id: string | undefined): Track {
  return tracks.find((track) => track.id === id) ?? tracks[0];
}
