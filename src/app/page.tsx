import Image from "next/image";
import Link from "next/link";

import { Desk } from "@/components/desk";
import { Live } from "@/components/live";
import { Repo } from "@/components/repo";
import { Rules } from "@/components/rules";
import { Section } from "@/components/section";
import { dataset } from "@/lib/data";
import { number } from "@/lib/format";
import { tracks, trackById } from "@/tracks";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const STEPS = [
  { name: "Croma trae el dato", body: "Sentencias, contratos, trámites y programas, directo de la fuente oficial." },
  { name: "Jev responde", body: "Preguntas de sí o no sobre cada registro, con qué tan seguro está de cada respuesta." },
  { name: "Las reglas deciden", body: "Una tabla a la vista convierte las respuestas en una acción. Lo dudoso va a una persona." },
];

export default async function Page({ searchParams }: Readonly<{ searchParams: SearchParams }>) {
  const { reto } = await searchParams;
  const track = trackById(typeof reto === "string" ? reto : undefined);
  const { items, model } = dataset(track.id);
  const judged = items.filter((item) => item.answers);
  const total = tracks.reduce((sum, { id }) => sum + dataset(id).items.length, 0);

  return (
    <main className="mx-auto max-w-5xl px-6 pb-24">
      <header className="flex items-center gap-4 py-8">
        <Image src="/croma.svg" alt="Croma" width={103} height={14} />
        <span className="text-faint">×</span>
        <Image src="/typesafe.svg" alt="TypeSafe AI" width={96} height={20} />
        <Repo />
      </header>

      <section className="pb-12 pt-8">
        <p className="font-mono text-xs uppercase tracking-wider text-faint">
          GovTech Hackathon 2026 · cuatro retos · {number(total)} registros oficiales
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-medium tracking-tight">
          Decisiones automáticas sobre datos públicos, con una persona donde hay duda
        </h1>
        <p className="mt-4 max-w-2xl text-soft">
          Croma trae registros oficiales de Colombia. Jev, el modelo de TypeSafe AI, responde preguntas sencillas sobre
          cada uno y dice qué tan seguro está. Con eso, unas reglas escritas a la vista deciden qué hacer.
        </p>

        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.name} className="border-l border-line pl-4">
              <p className="font-mono text-xs text-faint">0{index + 1}</p>
              <p className="mt-2 font-medium">{step.name}</p>
              <p className="mt-1 text-sm text-soft">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <nav className="sticky top-0 z-10 -mx-6 flex gap-1 overflow-x-auto border-y border-line bg-ink/90 px-6 py-2 backdrop-blur">
        {tracks.map(({ id, name }) => (
          <Link
            key={id}
            href={`/?reto=${id}`}
            scroll={false}
            aria-current={id === track.id ? "page" : undefined}
            className={`rounded-md px-3 py-1.5 text-sm transition-colors ${id === track.id ? "bg-paper text-ink" : "text-soft hover:text-paper"}`}
          >
            {name}
          </Link>
        ))}
      </nav>

      <section className="py-10">
        <p className="font-mono text-xs uppercase tracking-wider text-faint">
          Reto de {track.name} · {track.owner}
        </p>
        <h2 className="mt-3 max-w-3xl text-3xl font-medium tracking-tight">{track.title}</h2>
        <p className="mt-3 max-w-2xl text-soft">{track.lede}</p>
        <p className="mt-4 font-mono text-xs text-faint">
          Fuente: {track.source.name} con Croma · {track.source.endpoint}
        </p>
      </section>

      {judged.length === 0 ? (
        <Section label="Falta un paso" title="Aún no hay respuestas de Jev">
          <p className="max-w-2xl text-sm text-soft">
            Pon CROMA_API_KEY y TYPESAFE_API_KEY en .env.local y corre <span className="font-mono">pnpm decide</span>.
          </p>
        </Section>
      ) : (
        <>
          <Section
            label="Las preguntas"
            title="Lo que Jev responde sobre cada registro"
            note="Cada pregunta pide un solo juicio, de los que una persona haría de un vistazo."
          >
            <ul className="grid gap-6 md:grid-cols-3">
              {track.judgments.map((judgment) => (
                <li key={judgment.id} className="border-l border-line pl-4">
                  <p className="font-mono text-xs uppercase tracking-wider text-faint">{judgment.label}</p>
                  <p className="mt-2">{judgment.ask}</p>
                  <p className="mt-3 text-sm text-soft">
                    <span className="text-paper">Sí:</span> {judgment.yes}
                  </p>
                  <p className="mt-1 text-sm text-soft">
                    <span className="text-paper">No:</span> {judgment.no}
                  </p>
                </li>
              ))}
            </ul>
          </Section>

          <Section
            label="Las reglas"
            title="Cómo las respuestas se vuelven una acción"
            note="Jev no decide. Las reglas están escritas en el código y cualquiera puede leerlas y cambiarlas."
          >
            <Rules track={track} />
          </Section>

          <Section
            label="El resultado"
            title={`${number(judged.length)} ${track.unit} reales, ya decididos`}
            note="Toca una fila para ver solo esos casos."
          >
            <Desk key={track.id} trackId={track.id} items={judged} />
          </Section>

          <Section
            label="En vivo"
            title="Pruébalo con tu propio texto"
            note="Jev responde en menos de un segundo. El texto se envía a TypeSafe AI y no se guarda aquí."
          >
            <Live key={track.id} trackId={track.id} sample={judged[0]} />
          </Section>
        </>
      )}

      <footer className="border-t border-line pt-8 text-sm text-faint">
        Datos traídos con{" "}
        <a href="https://usecroma.com/es" className="underline-offset-4 hover:text-paper hover:underline">
          Croma
        </a>
        , respondidos por {model ?? "Jev"} de{" "}
        <a href="https://typesafe.ai" className="underline-offset-4 hover:text-paper hover:underline">
          TypeSafe AI
        </a>
        . Plantilla abierta de Croma Labs para el GovTech Hackathon 2026.
      </footer>
    </main>
  );
}
