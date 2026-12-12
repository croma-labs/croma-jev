import type { Track } from "@/lib/judge";

export const empleabilidad: Track = {
  id: "empleabilidad",
  name: "Empleabilidad",
  owner: "Secretaría General de la Alcaldía Mayor de Bogotá",
  challenge: "Ampliar el acceso de la juventud al empleo y reducir las barreras de género en el mercado laboral.",
  title: "Qué programas nuevos abren una ruta corta al empleo",
  lede: "Los programas de educación superior que entraron al registro SNIES desde junio de 2026. Jev juzga a qué campo forman y el código separa las rutas cortas de las largas.",
  unit: "programas",
  source: { name: "SNIES", endpoint: "/co/snies/programs-search/v1" },
  fields: { programa: "Programa", titulo: "Título que otorga", campo: "Campo de conocimiento" },
  judgments: [
    {
      id: "digital",
      label: "Forma en tecnología digital",
      ask: "¿El programa forma para trabajar en tecnología digital?",
      yes: "Enseña a desarrollar software, analizar datos, administrar redes o sistemas, o diseñar productos digitales.",
      no: "Forma para otro campo, como salud, derecho, educación, administración o una ingeniería que no es de sistemas.",
    },
    {
      id: "cuidado",
      label: "Forma para el cuidado",
      ask: "¿El programa forma para cuidar o atender directamente a personas?",
      yes: "Forma en enfermería, terapias, primera infancia, atención a personas mayores u otro oficio de cuidado.",
      no: "Forma para un trabajo que no consiste en cuidar o atender directamente a personas.",
    },
  ],
  flags: [
    {
      id: "corto",
      label: "Técnico o tecnológico",
      test: (facts) => /t[eé]cnic|tecnol[oó]gic/i.test(String(facts.nivel ?? "")),
    },
  ],
  outcomes: [
    { id: "digital_corta", label: "Ruta corta a empleo digital", detail: "Tecnología digital en dos o tres años." },
    { id: "digital_larga", label: "Ruta digital larga", detail: "Tecnología digital en pregrado o posgrado." },
    { id: "cuidado", label: "Ruta en cuidado", detail: "Oficios de cuidado, donde hoy trabajan sobre todo mujeres." },
    { id: "otra", label: "Otra área", detail: "No es tecnología digital ni cuidado." },
  ],
  rules: [
    { when: { digital: "yes", cuidado: "no", corto: "yes" }, then: "digital_corta" },
    { when: { digital: "yes", cuidado: "no", corto: "no" }, then: "digital_larga" },
    { when: { digital: "no", cuidado: "yes" }, then: "cuidado" },
    { when: { digital: "no", cuidado: "no" }, then: "otra" },
  ],
};
