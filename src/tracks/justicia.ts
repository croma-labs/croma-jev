import type { Track } from "@/lib/judge";

export const justicia: Track = {
  id: "justicia",
  name: "Justicia",
  owner: "Ministerio de Justicia y Consejo Superior de la Judicatura",
  challenge: "Acercar el sistema de justicia a la ciudadanía y facilitar el acceso a derechos.",
  title: "Qué tutelas dejaron una orden que alguien debe cumplir",
  lede: "Cada tutela que la Corte Constitucional publicó en 2026. Jev lee la decisión y el código arma la lista de órdenes a las que hay que hacerles seguimiento.",
  unit: "sentencias",
  source: { name: "Corte Constitucional", endpoint: "/co/corte-constitucional/rulings-search/v1" },
  fields: { sentencia: "Sentencia", decision: "Decisión de la Corte" },
  judgments: [
    {
      id: "amparo",
      label: "Protege un derecho",
      ask: "¿La Corte protege al menos un derecho de la persona que presentó la tutela?",
      yes: "La decisión ampara, tutela o concede la protección de uno o más derechos.",
      no: "La decisión niega la tutela, la declara improcedente o declara que ya no hay nada que proteger.",
    },
    {
      id: "plazo",
      label: "Fija un plazo",
      ask: "¿La decisión le ordena a alguien hacer algo dentro de un plazo contado en horas, días o meses?",
      yes: "Al menos una orden trae un plazo expreso para cumplirla.",
      no: "Ninguna orden trae un plazo para cumplirla.",
    },
    {
      id: "salud",
      label: "Ordena un servicio de salud",
      ask: "¿La decisión ordena prestar o autorizar un servicio de salud?",
      yes: "Ordena una cita, un tratamiento, un medicamento, una cirugía u otro servicio de salud.",
      no: "Las órdenes tratan otros asuntos, como una pensión, un cupo escolar o un trámite.",
    },
  ],
  flags: [],
  outcomes: [
    { id: "urgente", label: "Seguimiento urgente", detail: "Hay una orden de salud con plazo: se revisa primero." },
    { id: "seguimiento", label: "Seguimiento al plazo", detail: "Hay una orden con plazo: entra al calendario." },
    { id: "protegida", label: "Protegida sin plazo", detail: "El derecho quedó protegido, sin fecha que vigilar." },
    { id: "cerrada", label: "Sin órdenes que seguir", detail: "La Corte no protegió ningún derecho." },
  ],
  rules: [
    { when: { amparo: "no" }, then: "cerrada" },
    { when: { amparo: "yes", plazo: "no" }, then: "protegida" },
    { when: { amparo: "yes", plazo: "yes", salud: "yes" }, then: "urgente" },
    { when: { amparo: "yes", plazo: "yes", salud: "no" }, then: "seguimiento" },
  ],
};
