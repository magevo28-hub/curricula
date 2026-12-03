export const TEMPLATE_IDS = [
  "sidebar",
  "twocolumn",
  "minimal",
  "navy",
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export type TemplateMeta = {
  id: TemplateId;
  name: string;
  description: string;
  supportsPhoto: boolean;
  accent: string;
};

export const TEMPLATES: TemplateMeta[] = [
  {
    id: "sidebar",
    name: "Sidebar azul",
    description: "Columna azul con foto circular, contacto y skills a la izquierda.",
    supportsPhoto: true,
    accent: "#3a6ea5",
  },
  {
    id: "twocolumn",
    name: "Dos columnas",
    description: "Sidebar carbón con resumen; experiencia y skills a la derecha.",
    supportsPhoto: true,
    accent: "#2f3438",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Encabezado claro con foto rectangular y cuerpo de dos columnas.",
    supportsPhoto: true,
    accent: "#4a4a4a",
  },
  {
    id: "navy",
    name: "Barras navy",
    description: "Barras navy de sección; cabecera con nombre y contacto.",
    supportsPhoto: true,
    accent: "#1a3a5c",
  },
];

export const DEFAULT_TEMPLATE_ID: TemplateId = "sidebar";

export function isTemplateId(value: unknown): value is TemplateId {
  return (
    typeof value === "string" &&
    (TEMPLATE_IDS as readonly string[]).includes(value)
  );
}

export function resolveTemplateId(value: unknown): TemplateId {
  return isTemplateId(value) ? value : DEFAULT_TEMPLATE_ID;
}
