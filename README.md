# Croma + TypeSafe AI

![Croma × TypeSafe AI: datos de gobierno, ahora con Jev](docs/croma-jev.png)

![Decisiones automáticas sobre datos públicos, con una persona donde hay duda](docs/inicio.png)

**Una página que toma registros oficiales de Colombia, los lee uno por uno y decide qué hacer con cada uno. Cuando no está segura, se lo pasa a una persona.**

Mírala funcionando en **[typesafe.usecroma.com](https://typesafe.usecroma.com)**.

Es una plantilla abierta del GovTech Hackathon 2026. Trae un ejemplo para cada uno de los cuatro retos. Puedes copiarla, cambiar las preguntas y tener la tuya en minutos.

## La idea, sin tecnicismos

Imagina una oficina que recibe cien documentos al día. Alguien tiene que leerlos y decidir: este va al calendario, este es urgente, este no necesita nada.

Esta plantilla hace ese trabajo en tres pasos:

```mermaid
flowchart LR
    A["Croma<br/>trae el documento oficial"] --> B["Jev<br/>responde preguntas de sí o no<br/>y dice qué tan seguro está"]
    B --> C["Las reglas<br/>deciden qué hacer"]
    C --> D["Caso resuelto"]
    C --> E["Hay duda:<br/>lo revisa una persona"]
```

1. **Croma trae el dato.** Croma es una API que entrega datos oficiales del Estado (sentencias, contratos, trámites, programas) limpios y en un solo formato.
2. **Jev responde preguntas sencillas.** Jev es el modelo de TypeSafe AI. No escribe textos: responde preguntas como "¿la Corte protegió un derecho?" con un porcentaje. 99% es un sí claro. 3% es un no claro. 50% significa que no se puede saber.
3. **Unas reglas deciden.** Las reglas están escritas a la vista, como una tabla: "si protegió un derecho y hay un plazo, hacer seguimiento". Jev aporta las respuestas, pero la decisión la toman reglas que cualquiera puede leer y cambiar.

Lo que hace especial a este enfoque es el paso de la duda. Si Jev no está lo bastante seguro, el caso no se decide solo: va a una persona. Tú eliges qué tan seguro debe estar.

## Los cuatro retos

| Reto | Dato oficial | Qué decide |
| --- | --- | --- |
| **Justicia** | Tutelas de la Corte Constitucional de 2026 | Cuáles dejaron una orden con plazo a la que hay que hacerle seguimiento, y cuáles son urgentes porque ordenan un servicio de salud |
| **Transparencia** | Contratos recientes de SECOP | Cuáles no dicen con claridad qué se compró, para avisarle a una veeduría |
| **Reconstrucción** | Trámites del registro nacional SUIT | Cuáles le sirven a un hogar damnificado: vivienda, ayuda inmediata o reponer documentos |
| **Empleabilidad** | Programas nuevos del registro SNIES | Cuáles abren una ruta corta a un empleo en tecnología y cuáles forman para oficios de cuidado |

En total son 376 registros reales. Jev respondió las preguntas de cada reto en unos dos segundos.

## Qué vas a ver en la página

**Las reglas.** Una tabla que dice qué acción sale de cada combinación de respuestas.

![La tabla de reglas del reto de Reconstrucción](docs/reglas.png)

**El resultado.** Cuántos casos se resolvieron solos y cuántos pasan a una persona. Hay un control para elegir qué tan seguro debe estar Jev: si lo subes, más casos van a revisión humana; si lo bajas, se automatizan más. Cada caso muestra las respuestas de Jev con su porcentaje y el enlace al documento oficial.

![El resultado del reto de Transparencia](docs/resultado.png)

**En vivo.** Una caja para pegar tu propio texto y ver la respuesta al instante.

## Ponla a andar

Necesitas [Node.js](https://nodejs.org) 22 o más nuevo y [pnpm](https://pnpm.io).

**1. Copia el proyecto**

```bash
git clone https://github.com/croma-labs/croma-jev.git
cd croma-jev
pnpm install
```

**2. Consigue tus dos llaves**

- Croma: entra a [usecroma.com](https://usecroma.com/es) con el correo con el que te registraste al hackathon.
- TypeSafe AI: crea tu llave en [console.typesafe.ai/keys](https://console.typesafe.ai/keys).

Copia el archivo `.env.example` con el nombre `.env.local` y pega ahí las dos llaves.

**3. Ábrela**

```bash
pnpm dev
```

Entra a [localhost:3021](http://localhost:3021). La página ya trae los datos y las respuestas guardadas, así que funciona de inmediato. La llave de TypeSafe solo se usa en la caja "En vivo".

**4. Trae datos frescos (opcional)**

```bash
pnpm decide --refrescar
```

Esto vuelve a pedir los registros a Croma y a preguntarle a Jev. Gasta unos 20 créditos de Croma.

## Hazla tuya

Todo lo que define un reto está en un archivo corto dentro de `src/tracks/`. Ahí están las preguntas, las acciones posibles y la tabla de reglas, en español.

Si usas un agente como Claude Code, estos pedidos funcionan tal cual:

- "En el reto de Transparencia, agrega una pregunta: si el objeto menciona una marca específica."
- "Cambia el reto de Justicia para que use sentencias de la Corte Suprema."
- "Agrega un reto nuevo con las multas de la SIC y decide cuáles son contra empresas de telefonía."
- "Agrega una regla: si el contrato es directo y vale más de 500 millones, que lo revise una persona."

Después de cambiar una pregunta, corre `pnpm decide --repreguntar`. Vuelve a preguntarle a Jev con los datos que ya tienes, sin gastar créditos de Croma.

Un consejo que nos sirvió: si muchos casos caen en "Lo decide una persona", casi siempre la pregunta es muy vaga. Preguntar "¿este trámite le sirve a un hogar damnificado?" dejó a Jev en duda en 29 de 77 trámites. Al cambiarla por tres preguntas concretas (¿es sobre vivienda?, ¿entrega ayuda?, ¿repone un documento?), la duda bajó a 5.

## Dónde está cada cosa

| Archivo | Para qué sirve |
| --- | --- |
| `src/tracks/` | Las preguntas y las reglas de cada reto. Lo primero que vas a editar |
| `src/sources/` | De dónde sale el dato de cada reto y qué partes lee Jev |
| `src/lib/judge.ts` | Cómo un porcentaje se vuelve sí, no o duda, y cómo se aplican las reglas |
| `src/lib/jev.ts` | La llamada a Jev |
| `src/lib/croma.ts` | La llamada a Croma |
| `scripts/decide.ts` | Trae los datos, pregunta y guarda las respuestas |
| `src/data/` | Los datos y las respuestas guardadas |
| `AGENTS.md` | La guía para agentes de código |

## Lo que conviene saber

- **Es una muestra.** Cada reto trae cerca de cien registros para que el ejemplo sea rápido. No es el total de la fuente.
- **Jev puede equivocarse.** Por eso existe el paso de la duda y por eso cada caso enlaza al documento oficial.
- **Las reglas son de ejemplo.** Están pensadas para mostrar la idea. Un equipo que conozca el tema debe ajustarlas.
- **Las sentencias son documentos públicos** de la Corte Constitucional y pueden nombrar a las personas del caso, tal como las publica la Corte.
- **Lo que escribas en la caja "En vivo"** se envía a TypeSafe AI para responder. Esta página no lo guarda.

## Créditos

Hecho por [Croma Labs](https://usecroma.com/es) con [TypeSafe AI](https://typesafe.ai) para el GovTech Hackathon 2026. Licencia MIT.
