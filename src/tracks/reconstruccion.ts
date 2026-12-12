import type { Track } from "@/lib/judge";

export const reconstruccion: Track = {
  id: "reconstruccion",
  name: "Reconstrucción",
  owner: "PNUD",
  challenge: "Apoyar la recuperación de las comunidades afectadas por el terremoto en Colombia.",
  title: "Qué trámites del Estado le sirven a un hogar damnificado",
  lede: "Trámites del registro nacional SUIT. Jev responde si cada uno sirve para vivienda, ayuda o documentos, y el código arma la guía: qué ruta sigue cada trámite y cuál se puede hacer sin viajar.",
  unit: "trámites",
  source: { name: "SUIT", endpoint: "/co/suit/procedures-search/v1" },
  fields: { tramite: "Trámite", entidad: "Entidad", proposito: "Para qué sirve", resultado: "Qué se obtiene" },
  judgments: [
    {
      id: "vivienda",
      label: "Es sobre vivienda",
      ask: "¿Con este trámite un hogar consigue, construye o repara una vivienda?",
      yes: "El hogar recibe una vivienda, un subsidio de vivienda o un permiso para construir o reparar su casa.",
      no: "El trámite trata de otro asunto, como un documento, una ayuda en dinero o un registro.",
    },
    {
      id: "ayuda",
      label: "Entrega ayuda material",
      ask: "¿Con este trámite un hogar recibe dinero, alimentos u otra ayuda para sus gastos diarios?",
      yes: "El hogar recibe dinero, mercados, albergue temporal u otra ayuda humanitaria.",
      no: "El hogar recibe un documento, un permiso, un registro o una respuesta.",
    },
    {
      id: "documento",
      label: "Repone un documento",
      ask: "¿Con este trámite una persona obtiene de nuevo un documento de identidad que perdió?",
      yes: "Entrega un duplicado de la cédula, la tarjeta de identidad o el registro civil.",
      no: "No entrega un documento de identidad de una persona.",
    },
  ],
  flags: [{ id: "en_linea", label: "Se hace en línea", test: (facts) => facts.en_linea === "TOTALMENTE" }],
  outcomes: [
    { id: "vivienda", label: "Ruta de vivienda", detail: "Para conseguir, construir o reparar la casa." },
    { id: "ayuda", label: "Ayuda inmediata", detail: "Dinero, alimentos o albergue para los primeros días." },
    { id: "en_linea", label: "Documento, en línea", detail: "Se repone desde un celular, sin viajar." },
    { id: "jornada", label: "Documento, en jornada", detail: "Exige ir a una oficina: se lleva al territorio." },
    { id: "fuera", label: "Fuera de la guía", detail: "No es vivienda, ayuda ni documentos." },
  ],
  rules: [
    { when: { vivienda: "yes" }, then: "vivienda" },
    { when: { vivienda: "no", ayuda: "yes" }, then: "ayuda" },
    { when: { vivienda: "no", ayuda: "no", documento: "yes", en_linea: "yes" }, then: "en_linea" },
    { when: { vivienda: "no", ayuda: "no", documento: "yes", en_linea: "no" }, then: "jornada" },
    { when: { vivienda: "no", ayuda: "no", documento: "no" }, then: "fuera" },
  ],
};
