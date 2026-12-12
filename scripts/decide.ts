import { readFile, writeFile } from "node:fs/promises";

import { usage } from "@/lib/croma";
import { loadEnv } from "@/lib/env";
import { ask } from "@/lib/jev";
import type { Dataset, Item, Track } from "@/lib/judge";
import { sources } from "@/sources";
import { tracks } from "@/tracks";

const PARALLEL = 8;
const EMPTY: Dataset = { fetched_at: null, judged_at: null, model: null, items: [] };

loadEnv();

const only = flag("--reto");
const refresh = process.argv.includes("--refrescar");
const again = process.argv.includes("--repreguntar");

for (const track of tracks.filter(({ id }) => !only || id === only)) {
  const file = new URL(`../src/data/${track.id}.json`, import.meta.url);
  const saved = await load(file);
  const dataset = refresh || saved.items.length === 0 ? await fetched(track) : saved;
  await save(file, dataset);

  const pending = dataset.items.filter((item) => again || !item.answers);
  if (pending.length === 0) {
    console.log(`${track.name}: ${dataset.items.length} ${track.unit}, todo respondido`);
    continue;
  }

  const spent = await judge(track, pending, dataset);
  await save(file, { ...dataset, judged_at: new Date().toISOString() });
  console.log(
    `${track.name}: ${pending.length} ${track.unit} en ${spent.milliseconds} ms, ${spent.tokens} tokens de entrada`,
  );
}

if (usage.requests > 0) console.log(`Croma: ${usage.requests} llamadas, quedan ${usage.creditsLeft ?? "?"} créditos`);

async function fetched(track: Track): Promise<Dataset> {
  const items = await sources[track.id]();
  console.log(`${track.name}: ${items.length} ${track.unit} traídos de ${track.source.name}`);
  return { ...EMPTY, fetched_at: new Date().toISOString(), items };
}

async function judge(track: Track, pending: Item[], dataset: Dataset) {
  const started = performance.now();
  let tokens = 0;

  for (let index = 0; index < pending.length; index += PARALLEL) {
    await Promise.all(
      pending.slice(index, index + PARALLEL).map(async (item) => {
        const verdict = await ask(track, item.state);
        item.answers = verdict.answers;
        dataset.model = verdict.model;
        tokens += verdict.tokens;
      }),
    );
  }

  return { tokens, milliseconds: Math.round(performance.now() - started) };
}

async function load(file: URL): Promise<Dataset> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as Dataset;
  } catch {
    return EMPTY;
  }
}

function save(file: URL, dataset: Dataset): Promise<void> {
  return writeFile(file, `${JSON.stringify(dataset, null, 2)}\n`);
}

function flag(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}
