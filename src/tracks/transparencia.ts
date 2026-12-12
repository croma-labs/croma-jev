import type { Track } from "@/lib/judge";

export const transparencia: Track = {
  id: "transparencia",
  name: "Transparencia",
  owner: "MinTIC",
  challenge: "Fortalecer el control ciudadano, la rendición de cuentas y el uso abierto de la información pública.",
  title: "Qué contratos no dicen con claridad qué se compró",
  lede: "Los contratos más recientes publicados en SECOP, firmados desde noviembre de 2026. Jev juzga si el objeto se puede verificar y el código lo cruza con la modalidad para avisarle a una veeduría.",
  unit: "contratos",
  source: { name: "SECOP", endpoint: "/co/secop/contracts-search/v1" },
  fields: { entidad: "Entidad", objeto: "Objeto del contrato" },
  judgments: [
    {
      id: "verificable",
      label: "Objeto verificable",
      ask: "¿El objeto nombra el bien, la obra o el servicio concreto que se va a entregar?",
      yes: "Con solo leer el objeto, alguien podría comprobar si lo contratado se entregó.",
      no: "El objeto usa fórmulas generales, como apoyo a la gestión o actividades varias, sin decir qué se entrega.",
    },
    {
      id: "emergencia",
      label: "Atiende una emergencia",
      ask: "¿El contrato responde a una emergencia o a un desastre?",
      yes: "El objeto menciona una emergencia, una calamidad, un desastre o una urgencia manifiesta.",
      no: "El objeto describe una compra o un servicio de funcionamiento normal de la entidad.",
    },
  ],
  flags: [
    {
      id: "directa",
      label: "Contratación directa",
      test: (facts) => String(facts.modalidad ?? "").toLowerCase().includes("directa"),
    },
  ],
  outcomes: [
    { id: "urgencia", label: "Vigilar como urgencia", detail: "Emergencia contratada sin competencia: se revisa el soporte." },
    { id: "alerta", label: "Alerta para veeduría", detail: "Contratación directa con un objeto que no se puede verificar." },
    { id: "aclarar", label: "Pedir que aclaren el objeto", detail: "Hubo competencia, pero el objeto es vago." },
    { id: "limpio", label: "Sin alertas", detail: "El objeto dice qué se entrega." },
  ],
  rules: [
    { when: { emergencia: "yes", directa: "yes" }, then: "urgencia" },
    { when: { verificable: "no", directa: "yes" }, then: "alerta" },
    { when: { verificable: "no", directa: "no" }, then: "aclarar" },
    { when: { verificable: "yes" }, then: "limpio" },
  ],
};
