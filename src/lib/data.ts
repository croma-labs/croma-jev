import empleabilidad from "@/data/empleabilidad.json";
import justicia from "@/data/justicia.json";
import reconstruccion from "@/data/reconstruccion.json";
import transparencia from "@/data/transparencia.json";

import type { Dataset } from "./judge";

const datasets = { justicia, transparencia, reconstruccion, empleabilidad } as unknown as Record<string, Dataset>;

export function dataset(id: string): Dataset {
  return datasets[id];
}
