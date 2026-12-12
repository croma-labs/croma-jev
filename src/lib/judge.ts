export type Reading = "yes" | "no" | "open";
export type Facts = Record<string, string | number | boolean | null>;
export type State = Record<string, string>;
export type Answers = Record<string, number>;

export interface Judgment {
  id: string;
  label: string;
  ask: string;
  yes: string;
  no: string;
}

export interface Flag {
  id: string;
  label: string;
  test: (facts: Facts) => boolean;
}

export interface Outcome {
  id: string;
  label: string;
  detail: string;
}

export interface Rule {
  when: Record<string, "yes" | "no">;
  then: string;
}

export interface Track {
  id: string;
  name: string;
  owner: string;
  challenge: string;
  title: string;
  lede: string;
  unit: string;
  source: { name: string; endpoint: string };
  fields: Record<string, string>;
  judgments: Judgment[];
  flags: Flag[];
  outcomes: Outcome[];
  rules: Rule[];
}

export interface Item {
  id: string;
  title: string;
  meta: string;
  url: string | null;
  facts: Facts;
  state: State;
  answers: Answers | null;
}

export interface Dataset {
  fetched_at: string | null;
  judged_at: string | null;
  model: string | null;
  items: Item[];
}

export const MODEL = "jev-latest";
export const CERTAINTY = { min: 0.55, max: 0.95, start: 0.7, step: 0.05 } as const;

export const PERSON: Outcome = {
  id: "persona",
  label: "Lo decide una persona",
  detail: "Jev no está lo bastante seguro de alguna respuesta, o la combinación no tiene regla.",
};

export function read(probability: number, certainty: number): Reading {
  if (probability >= certainty) return "yes";
  if (probability <= 1 - certainty) return "no";
  return "open";
}

export function readings(track: Track, item: Item, certainty: number): Record<string, Reading> {
  const judged = track.judgments.map(({ id }) => [id, read(item.answers?.[id] ?? 0.5, certainty)] as const);
  const known = track.flags.map(({ id, test }) => [id, test(item.facts) ? "yes" : "no"] as const);
  return Object.fromEntries([...judged, ...known]);
}

export function settle(track: Track, item: Item, certainty: number): Outcome {
  const seen = readings(track, item, certainty);

  for (const rule of track.rules) {
    const conditions = Object.entries(rule.when);
    if (conditions.some(([id]) => seen[id] === "open")) return PERSON;
    if (conditions.every(([id, expected]) => seen[id] === expected)) {
      return track.outcomes.find((outcome) => outcome.id === rule.then) ?? PERSON;
    }
  }

  return PERSON;
}

export function request(track: Track, state: State) {
  return {
    model: MODEL,
    state,
    questions: Object.fromEntries(
      track.judgments.map(({ id, ask, yes, no }) => [
        id,
        { type: "noul" as const, instructions: ask, criteria: { true: yes, false: no } },
      ]),
    ),
  };
}
