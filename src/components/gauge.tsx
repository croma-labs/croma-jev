import { read, type Reading } from "@/lib/judge";

const WORD: Record<Reading, string> = { yes: "Sí", no: "No", open: "Dudoso" };

export function Gauge({
  label,
  probability,
  certainty,
}: Readonly<{ label: string; probability: number; certainty: number }>) {
  const reading = read(probability, certainty);
  const open = reading === "open";

  return (
    <div className="grid grid-cols-[minmax(0,13rem)_1fr_5.5rem] items-center gap-3 text-sm">
      <span className="truncate text-soft">{label}</span>
      <div className="relative h-1.5 rounded-full bg-line">
        <div
          className="absolute inset-y-0 bg-signal/15"
          style={{ left: `${(1 - certainty) * 100}%`, right: `${(1 - certainty) * 100}%` }}
        />
        <div
          className={`absolute inset-y-0 left-0 rounded-full transition-[width] duration-500 ${open ? "bg-signal" : "bg-paper"}`}
          style={{ width: `${Math.max(probability * 100, 1.5)}%` }}
        />
      </div>
      <span className={`text-right font-mono text-xs ${open ? "text-signal" : "text-paper"}`}>
        {WORD[reading]} {Math.round(probability * 100)}%
      </span>
    </div>
  );
}
