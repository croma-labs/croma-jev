import type { Item } from "@/lib/judge";

import { empleabilidad } from "./empleabilidad";
import { justicia } from "./justicia";
import { reconstruccion } from "./reconstruccion";
import { transparencia } from "./transparencia";

export const sources: Record<string, () => Promise<Item[]>> = {
  justicia,
  transparencia,
  reconstruccion,
  empleabilidad,
};
