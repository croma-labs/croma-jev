"use server";

import { headers } from "next/headers";

import { ask, type Verdict } from "@/lib/jev";
import type { State } from "@/lib/judge";
import { tracks } from "@/tracks";

export type Reply = { ok: true; verdict: Verdict } | { ok: false; message: string };

const LONGEST = 6000;
const PER_MINUTE = 20;
const MINUTE = 60_000;
const recent = new Map<string, number[]>();

export async function judge(trackId: string, state: State): Promise<Reply> {
  const track = tracks.find(({ id }) => id === trackId);
  if (!track) return { ok: false, message: "Ese reto no existe." };

  const clean = Object.fromEntries(
    Object.keys(track.fields).map((field) => [field, String(state[field] ?? "").slice(0, LONGEST)]),
  );
  if (Object.values(clean).every((value) => value.trim() === "")) {
    return { ok: false, message: "Escribe algo para que Jev lo lea." };
  }
  if (!(await allowed())) return { ok: false, message: "Muchas preguntas seguidas. Espera un minuto." };

  try {
    return { ok: true, verdict: await ask(track, clean) };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "Jev no respondió. Revisa TYPESAFE_API_KEY e intenta de nuevo." };
  }
}

async function allowed(): Promise<boolean> {
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const now = Date.now();
  const calls = (recent.get(address) ?? []).filter((at) => now - at < MINUTE);
  recent.set(address, [...calls, now]);
  return calls.length < PER_MINUTE;
}
