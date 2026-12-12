"use client";

import { useState, useTransition } from "react";

import { judge, type Reply } from "@/app/actions";
import { Gauge } from "@/components/gauge";
import { Known } from "@/components/known";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { number } from "@/lib/format";
import { CERTAINTY, settle, type Item } from "@/lib/judge";
import { trackById } from "@/tracks";

export function Live({ trackId, sample }: Readonly<{ trackId: string; sample: Item }>) {
  const track = trackById(trackId);
  const [state, setState] = useState(sample.state);
  const [reply, setReply] = useState<Reply | null>(null);
  const [pending, startTransition] = useTransition();

  const verdict = reply?.ok ? reply.verdict : null;
  const outcome = verdict ? settle(track, { ...sample, answers: verdict.answers }, CERTAINTY.start) : null;

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(async () => setReply(await judge(track.id, state)));
        }}
      >
        {Object.entries(track.fields).map(([field, label]) => (
          <label key={field} className="flex flex-col gap-2 text-sm text-soft">
            {label}
            <Textarea
              value={state[field] ?? ""}
              onChange={(event) => setState({ ...state, [field]: event.target.value })}
              className="max-h-56 min-h-10 text-paper"
            />
          </label>
        ))}
        <Button type="submit" disabled={pending} className="self-start">
          {pending ? "Jev está leyendo" : "Preguntarle a Jev"}
        </Button>
      </form>

      <div className="border-l border-line pl-6">
        {verdict && outcome ? (
          <>
            <p className="font-mono text-xs uppercase tracking-wider text-faint">Resultado</p>
            <p className="mt-2 text-2xl font-medium tracking-tight">{outcome.label}</p>
            <p className="mt-1 text-sm text-soft">{outcome.detail}</p>
            <div className="mt-6 flex flex-col gap-2">
              {track.judgments.map((judgment) => (
                <Gauge
                  key={judgment.id}
                  label={judgment.label}
                  probability={verdict.answers[judgment.id]}
                  certainty={CERTAINTY.start}
                />
              ))}
              <Known flags={track.flags} facts={sample.facts} />
            </div>
            <p className="mt-6 font-mono text-xs text-faint">
              {number(verdict.milliseconds)} ms · {number(verdict.tokens)} tokens leídos · {verdict.model}
            </p>
          </>
        ) : (
          <p className="max-w-sm text-sm text-faint">
            {reply && !reply.ok
              ? reply.message
              : "Cambia el texto de la izquierda o pega uno tuyo. Jev responde las mismas preguntas en vivo y las reglas deciden qué hacer."}
          </p>
        )}
      </div>
    </div>
  );
}
