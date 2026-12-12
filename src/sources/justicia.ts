import { croma } from "@/lib/croma";
import { date } from "@/lib/format";
import type { Item } from "@/lib/judge";

interface Ruling {
  id: string;
  number: string;
  ruling_date: string | null;
  reporting_judges: string[];
  decision: string | null;
  url?: string | null;
  official_url?: string | null;
}

const PAGES = [1, 2];
const LENGTH = 4000;

export async function justicia(): Promise<Item[]> {
  const pages = await Promise.all(
    PAGES.map((page) =>
      croma<Ruling>("/co/corte-constitucional/rulings-search/v1", { type: "T", year: 2026, per_page: 50, page }),
    ),
  );

  return pages
    .flatMap((page) => page.results)
    .filter((ruling) => ruling.decision)
    .map((ruling) => ({
      id: ruling.id,
      title: `Sentencia ${ruling.number}`,
      meta: [date(ruling.ruling_date), ruling.reporting_judges[0]].filter(Boolean).join(" · "),
      url: ruling.official_url ?? ruling.url ?? null,
      facts: {},
      state: { sentencia: ruling.number, decision: (ruling.decision ?? "").slice(0, LENGTH) },
      answers: null,
    }));
}
