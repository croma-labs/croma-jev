<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Croma + TypeSafe AI (Jev)

Plantilla del GovTech Hackathon 2026. Croma trae registros oficiales de Colombia, Jev (el modelo de TypeSafe AI) responde preguntas de sí o no sobre cada uno con una probabilidad, y unas reglas en código convierten esas respuestas en una acción. Lo dudoso pasa a una persona. Hay un reto por pestaña: Justicia, Transparencia, Reconstrucción y Empleabilidad. La interfaz y los textos van en español; el código en inglés.

Si tienes la skill de TypeSafe instalada (`claude plugin marketplace add typesafe-ai/skills` y `claude plugin install typesafe@typesafe-ai`), úsala al tocar preguntas o reglas.

## Mapa

- `src/tracks/<reto>.ts`: todo lo que define un reto, en un solo archivo. Las preguntas (`judgments`), los datos que ya vienen en el registro (`flags`), las acciones posibles (`outcomes`) y la tabla de reglas (`rules`). Es lo primero que se edita.
- `src/sources/<reto>.ts`: trae los registros de Croma y arma, para cada uno, el `state` (lo que Jev lee) y los `facts` (datos que usa el código).
- `src/lib/judge.ts`: la lógica, sin dependencias. `read()` convierte una probabilidad en sí, no o dudoso según la certeza exigida. `settle()` recorre las reglas en orden y devuelve la acción. `request()` arma el cuerpo exacto que se le envía a Jev.
- `src/lib/jev.ts`: la llamada a Jev con el SDK `@typesafe-ai/sdk`. Solo corre en el servidor.
- `src/lib/croma.ts`: cliente de Croma. Un `POST` por endpoint con `Authorization: Bearer $CROMA_API_KEY`.
- `scripts/decide.ts`: `pnpm decide`. Trae los registros, le pregunta a Jev y guarda todo en `src/data/<reto>.json`. La página lee esos archivos, así que abrirla no gasta créditos.
- `src/app/page.tsx` y `src/components/`: la página. `desk.tsx` es el tablero con el control de certeza; `live.tsx` es la caja para probar en vivo; `rules.tsx` pinta la tabla de reglas.
- `src/app/actions.ts`: la acción de servidor de la caja en vivo, con un límite de 20 preguntas por minuto por visitante.

## Comandos

- `pnpm decide`: completa lo que falte. No vuelve a llamar a Croma ni a Jev por lo que ya está guardado.
- `pnpm decide --reto justicia`: solo un reto.
- `pnpm decide --repreguntar`: vuelve a preguntarle a Jev con los registros guardados. Úsalo al cambiar una pregunta. No gasta créditos de Croma.
- `pnpm decide --refrescar`: vuelve a traer los registros de Croma y a preguntar.
- `pnpm typecheck && pnpm lint` antes de entregar.

## Cómo se decide

1. Jev devuelve, por cada pregunta, la probabilidad de que la respuesta sea sí (entre 0 y 1).
2. Con una certeza de 70%, 0.70 o más es sí, 0.30 o menos es no, y lo demás es dudoso.
3. Las reglas se leen de arriba abajo. Si una regla necesita una respuesta dudosa, el caso va a una persona. Si ninguna regla coincide, también.
4. Jev solo aporta juicios. La decisión vive en `rules`, donde se puede leer y probar.

## Escribir buenas preguntas

- Una pregunta, un juicio, algo que una persona respondería de un vistazo con solo leer el `state`.
- Pregunta por algo concreto y observable. "¿Con este trámite un hogar consigue, construye o repara una vivienda?" funciona; "¿Le sirve a un hogar damnificado?" deja a Jev en duda.
- Sin "o" ni "y" que junten dos condiciones: mejor dos preguntas.
- Describe el sí y el no como situaciones concretas (`yes`, `no`).
- Lo que es un dato exacto (modalidad, nivel, si se hace en línea) va en `flags`, no en una pregunta.
- Manda en el `state` solo los campos que las preguntas necesitan, con nombres claros.
- Cuando algo salga mal, mira primero el cuerpo enviado (la página lo muestra en "Ver lo que se le envió a Jev"), luego el `state`, y al final la redacción.

## Agregar o cambiar un reto

1. Busca el endpoint en `https://api.croma.run/catalog` (no pide llave).
2. Escribe `src/sources/<reto>.ts` y regístralo en `src/sources/index.ts`.
3. Escribe `src/tracks/<reto>.ts` y regístralo en `src/tracks/index.ts`. Agrega su JSON a `src/lib/data.ts`.
4. `pnpm decide --reto <reto>` y revisa los casos que quedan en "Lo decide una persona": suelen mostrar una pregunta vaga.

## Croma y TypeSafe

- Croma: cada llamada gasta créditos. El encabezado `x-ratelimit-remaining` dice cuántos quedan. No reintentes en bucle. Documentación: `https://docs.usecroma.com`.
- TypeSafe: la llave va en `TYPESAFE_API_KEY` y nunca llega al navegador. Documentación: `https://docs.typesafe.ai/llms.txt`. Además de sí o no (`noul`), Jev responde `choice` (elegir una opción) y `score` (una escala); esta plantilla usa solo `noul`.
- Si Jev falla, se muestra un error. Nunca se toma un fallo como un "no".

## Reglas

- No inventes datos ni respuestas. Si faltan, la página muestra el paso que falta.
- Los nombres de entidades, modalidades y programas se dejan como los publica la fuente.
- `.env.local` no se sube.
