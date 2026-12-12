import { croma } from "@/lib/croma";
import type { Item } from "@/lib/judge";

interface Program {
  program_code: string;
  name: string;
  degree_title: string | null;
  institution_name: string | null;
  level: string | null;
  modality: string | null;
  municipality: string | null;
  cine_detailed_field: string | null;
}

const SINCE = "2026-06-01";

export async function empleabilidad(): Promise<Item[]> {
  const page = await croma<Program>("/co/snies/programs-search/v1", {
    status: "active",
    from_date: SINCE,
    per_page: 100,
  });

  return page.results.map((program) => ({
    id: program.program_code,
    title: program.name,
    meta: [program.institution_name, program.level, program.modality, program.municipality].filter(Boolean).join(" · "),
    url: null,
    facts: { nivel: program.level, modalidad: program.modality },
    state: {
      programa: program.name,
      titulo: program.degree_title ?? "",
      campo: program.cine_detailed_field ?? "",
    },
    answers: null,
  }));
}
