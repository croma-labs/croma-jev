"use client";

import { ArrowUpRight } from "lucide-react";
import { useMemo, useState } from "react";

import { Gauge } from "@/components/gauge";
import { Known } from "@/components/known";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { number, percent } from "@/lib/format";
import { CERTAINTY, PERSON, request, settle, type Item } from "@/lib/judge";
import { trackById } from "@/tracks";

const STEP = 8;

export function Desk({ trackId, items }: Readonly<{ trackId: string; items: Item[] }>) {
  const track = trackById(trackId);
  const [certainty, setCertainty] = useState<number>(CERTAINTY.start);
  const [picked, setPicked] = useState<string | null>(null);
  const [shown, setShown] = useState(STEP);

  const settled = useMemo(
    () => items.map((item) => ({ item, outcome: settle(track, item, certainty) })),
    [items, track, certainty],
  );
  const outcomes = [...track.outcomes, PERSON].map((outcome) => ({
    ...outcome,
    count: settled.filter((entry) => entry.outcome.id === outcome.id).length,
  }));
  const alone = items.length - (outcomes.at(-1)?.count ?? 0);
  const visible = settled.filter((entry) => picked === null || entry.outcome.id === picked);
  const share = Math.round(certainty * 100);

  return (
    <div>
      <div className="grid gap-8 md:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="font-mono text-5xl tracking-tight">{percent(alone, items.length)}</p>
          <p className="mt-2 text-soft">
            {number(alone)} de {number(items.length)} {track.unit} se resuelven sin ayuda. El resto, {" "}
            <span className="text-signal">{number(items.length - alone)}</span>, pasa a una persona.
          </p>

          <div className="mt-8">
            <div className="flex items-baseline justify-between">
              <label className="text-sm">Qué tan seguro debe estar Jev</label>
              <span className="font-mono text-sm">{share}%</span>
            </div>
            <Slider
              className="mt-4"
              value={[certainty]}
              min={CERTAINTY.min}
              max={CERTAINTY.max}
              step={CERTAINTY.step}
              onValueChange={(value) => setCertainty(Array.isArray(value) ? value[0] : value)}
            />
            <p className="mt-4 text-sm text-faint">
              Con {share}%, un sí vale desde {share}% y un no hasta {100 - share}%. Lo que cae en medio es dudoso y lo
              revisa una persona. Mueve el control y mira cómo cambia el reparto.
            </p>
          </div>
        </div>

        <ul className="flex flex-col">
          {outcomes.map((outcome) => {
            const person = outcome.id === PERSON.id;
            const active = picked === outcome.id;
            return (
              <li key={outcome.id}>
                <button
                  type="button"
                  onClick={() => {
                    setPicked(active ? null : outcome.id);
                    setShown(STEP);
                  }}
                  aria-pressed={active}
                  className={`relative grid w-full grid-cols-[1fr_auto] gap-x-4 border-t border-line px-3 py-3 text-left transition-colors hover:bg-secondary ${active ? "bg-secondary" : ""}`}
                >
                  <span
                    className={`absolute inset-y-0 left-0 opacity-10 transition-[width] duration-500 ${person ? "bg-signal" : "bg-paper"}`}
                    style={{ width: `${items.length ? (outcome.count / items.length) * 100 : 0}%` }}
                  />
                  <span className={`relative text-sm ${person ? "text-signal" : ""}`}>{outcome.label}</span>
                  <span className={`relative font-mono text-sm ${person ? "text-signal" : ""}`}>
                    {number(outcome.count)}
                  </span>
                  <span className="relative col-span-2 text-xs text-faint">{outcome.detail}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-10 font-mono text-xs uppercase tracking-wider text-faint">
        {picked === null ? `Los ${number(items.length)} ${track.unit}` : outcomes.find(({ id }) => id === picked)?.label}
        {" · "}
        {number(visible.length)}
      </p>

      <ul className="mt-3">
        {visible.slice(0, shown).map(({ item, outcome }) => (
          <li key={item.id} className="border-t border-line py-5">
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
              <div className="min-w-0 max-w-2xl">
                <p className="font-medium">{item.title}</p>
                <p className="mt-1 text-sm text-faint">{item.meta}</p>
              </div>
              <span
                className={`rounded-sm border px-2 py-1 font-mono text-xs ${outcome.id === PERSON.id ? "border-signal/40 text-signal" : "border-input"}`}
              >
                {outcome.label}
              </span>
            </div>

            <div className="mt-4 flex max-w-2xl flex-col gap-2">
              {track.judgments.map((judgment) => (
                <Gauge
                  key={judgment.id}
                  label={judgment.label}
                  probability={item.answers?.[judgment.id] ?? 0.5}
                  certainty={certainty}
                />
              ))}
              <Known flags={track.flags} facts={item.facts} />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-faint">
              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 underline-offset-4 hover:text-paper hover:underline"
                >
                  Ver en la fuente oficial <ArrowUpRight className="size-3" />
                </a>
              ) : null}
              <details className="w-full">
                <summary className="cursor-pointer hover:text-paper">Ver lo que se le envió a Jev</summary>
                <pre className="mt-3 max-h-72 overflow-auto rounded-md border border-line p-4 font-mono text-xs leading-relaxed text-soft">
                  {JSON.stringify(request(track, item.state), null, 2)}
                </pre>
              </details>
            </div>
          </li>
        ))}
      </ul>

      {visible.length > shown ? (
        <Button variant="outline" className="mt-2" onClick={() => setShown(shown + STEP * 2)}>
          Ver más
        </Button>
      ) : null}
    </div>
  );
}
