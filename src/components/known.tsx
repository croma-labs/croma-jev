import type { Facts, Flag } from "@/lib/judge";

export function Known({ flags, facts }: Readonly<{ flags: Flag[]; facts: Facts }>) {
  return flags.map((flag) => (
    <div key={flag.id} className="grid grid-cols-[minmax(0,13rem)_1fr] items-center gap-3 text-sm">
      <span className="truncate text-soft">{flag.label}</span>
      <span className="font-mono text-xs text-faint">{flag.test(facts) ? "Sí" : "No"} · dato del registro</span>
    </div>
  ));
}
