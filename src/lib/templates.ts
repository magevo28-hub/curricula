import { DEFAULT_ACCENT_COLOR } from "@/lib/colors";

export const TEMPLATE_IDS = [
  "sidebar",
  "twocolumn",
  "minimal",
  "navy",
  "rose",
  "mono",
  "portrait",
  "cutout",
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

/** Structural layout family used by the thumbnail miniatures. */
export type TemplateLayout =
  | "sidebar-header"
  | "sidebar-plain"
  | "minimal-header"
  | "bars"
  | "rose-tint"
  | "mono-split"
  | "portrait-timeline"
  | "cutout-header";

export type TemplateMeta = {
  id: TemplateId;
  name: string;
  description: string;
  supportsPhoto: boolean;
  /** Suggested default accent when the user picks this plantilla. */
  defaultAccent: string;
  layout: TemplateLayout;
};

export const TEMPLATES: TemplateMeta[] = [
  {
    id: "sidebar",
    name: "Sidebar clásica",
    description: "Columna de color con foto circular y cabecera oscura.",
    supportsPhoto: true,
    defaultAccent: "#3a6ea5",
    layout: "sidebar-header",
  },
  {
    id: "twocolumn",
    name: "Dos columnas",
    description: "Sidebar de color con resumen; experiencia a la derecha.",
    supportsPhoto: true,
    defaultAccent: "#2f3438",
    layout: "sidebar-plain",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Encabezado claro con foto rectangular y cuerpo de dos columnas.",
    supportsPhoto: true,
    defaultAccent: "#4a4a4a",
    layout: "minimal-header",
  },
  {
    id: "navy",
    name: "Barras de sección",
    description: "Barras de color en cada sección; cabecera con nombre y contacto.",
    supportsPhoto: true,
    defaultAccent: "#1a3a5c",
    layout: "bars",
  },
  {
    id: "rose",
    name: "Sidebar tintada",
    description: "Sidebar + banda clara en el nombre; timeline en experiencia.",
    supportsPhoto: true,
    defaultAccent: "#c08f7e",
    layout: "rose-tint",
  },
  {
    id: "mono",
    name: "Mono minimal",
    description: "Blanco limpio, líneas finas y tipografía austera.",
    supportsPhoto: false,
    defaultAccent: "#2a2a2a",
    layout: "mono-split",
  },
  {
    id: "portrait",
    name: "Foto en cabecera",
    description: "Foto circular arriba y línea vertical de acento a la izquierda.",
    supportsPhoto: true,
    defaultAccent: "#c08f7e",
    layout: "portrait-timeline",
  },
  {
    id: "cutout",
    name: "Cutout header",
    description:
      "Banda oscura con foto sin fondo; sidebar con barras de skills y experiencia.",
    supportsPhoto: true,
    defaultAccent: "#c9a227",
    layout: "cutout-header",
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

export function templateMeta(id: TemplateId): TemplateMeta {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}

export function defaultAccentForTemplate(id: unknown): string {
  if (isTemplateId(id)) return templateMeta(id).defaultAccent;
  return DEFAULT_ACCENT_COLOR;
}
