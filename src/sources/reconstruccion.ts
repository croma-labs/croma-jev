import { croma } from "@/lib/croma";
import type { Item } from "@/lib/judge";

interface Procedure {
  id: string;
  name: string;
  purpose: string | null;
  result: string | null;
  time_to_obtain: string | null;
  entity_name: string | null;
  online: string | null;
  official_url: string | null;
}

const SEARCHES = [
  "subsidio de vivienda",
  "ayuda humanitaria",
  "damnificados desastre",
  "duplicado cédula",
  "registro de víctimas",
  "licencia de construcción",
  "registro de marca",
];
const PER_SEARCH = 12;

export async function reconstruccion(): Promise<Item[]> {
  const pages = await Promise.all(
    SEARCHES.map((query) => croma<Procedure>("/co/suit/procedures-search/v1", { query, per_page: PER_SEARCH })),
  );
  const unique = new Map(pages.flatMap((page) => page.results).map((procedure) => [procedure.id, procedure]));

  return [...unique.values()].map((procedure) => ({
    id: procedure.id,
    title: procedure.name,
    meta: [procedure.entity_name, procedure.time_to_obtain, online(procedure.online)].filter(Boolean).join(" · "),
    url: procedure.official_url,
    facts: { en_linea: procedure.online },
    state: {
      tramite: procedure.name,
      entidad: procedure.entity_name ?? "",
      proposito: procedure.purpose ?? "",
      resultado: procedure.result ?? "",
    },
    answers: null,
  }));
}

function online(value: string | null): string {
  if (value === "TOTALMENTE") return "En línea";
  if (value === "PARCIALMENTE") return "Parte en línea";
  return "Presencial";
}
