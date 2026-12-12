import { croma } from "@/lib/croma";
import { cop, date, sentence } from "@/lib/format";
import type { Item } from "@/lib/judge";

interface Contract {
  id: string;
  entity: string | null;
  object: string | null;
  modality: string | null;
  value: number | null;
  sign_date: string | null;
  url: string | null;
}

const SHORTEST = 30;
const SINCE = "2026-11-01";

export async function transparencia(): Promise<Item[]> {
  const page = await croma<Contract>("/co/secop/contracts-search/v1", {
    sort: "recent",
    from_date: SINCE,
    to_date: new Date().toISOString().slice(0, 10),
    per_page: 100,
  });

  return page.results
    .filter((contract) => (contract.object ?? "").trim().length >= SHORTEST)
    .map((contract) => ({
      id: contract.id,
      title: sentence(contract.object ?? "", 140),
      meta: [contract.entity, contract.modality, cop(contract.value ?? 0), date(contract.sign_date)]
        .filter(Boolean)
        .join(" · "),
      url: contract.url,
      facts: { modalidad: contract.modality, valor: contract.value },
      state: { entidad: contract.entity ?? "", objeto: (contract.object ?? "").trim() },
      answers: null,
    }));
}
