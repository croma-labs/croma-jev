import { TypeSafeClient } from "@typesafe-ai/sdk";

import { required } from "./env";
import { request, type Answers, type State, type Track } from "./judge";

export interface Verdict {
  answers: Answers;
  model: string;
  tokens: number;
  milliseconds: number;
}

let client: TypeSafeClient | undefined;

export async function ask(track: Track, state: State): Promise<Verdict> {
  client ??= new TypeSafeClient({ apiKey: required("TYPESAFE_API_KEY") });

  const started = performance.now();
  const { answers, model, usage } = await client.systemOne(request(track, state));

  return {
    answers: Object.fromEntries(Object.entries(answers).map(([id, answer]) => [id, answer.noul])),
    model,
    tokens: usage.input_tokens ?? 0,
    milliseconds: Math.round(performance.now() - started),
  };
}
