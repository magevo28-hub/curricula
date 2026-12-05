import { writeFile, mkdir } from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { renderCvPdf } from "../src/lib/pdf";
import type { CvRecord } from "../src/lib/types";
import {
  TEMPLATE_IDS,
  defaultAccentForTemplate,
} from "../src/lib/templates";

/**
 * Dense fixture that previously orphaned cutout page 2 with a dangling
 * formación date / mid-entry split ("… · 1992 – 1995").
 */
const dense: Omit<CvRecord, "templateId" | "accentColor"> = {
  id: "pagination-dense",
  fullName: "María Elena Rodríguez García",
  email: "maria.rodriguez@example.com",
  phone: "+52 55 9876 5432",
  location: "Ciudad de México, México",
  headline: "Directora de Operaciones · Estrategia y transformación organizacional",
  summary:
    "Ejecutiva con más de 20 años de experiencia en operaciones, logística y transformación organizacional. He liderado equipos multidisciplinarios en entornos de alta demanda, impulsando eficiencia operativa y cultura de mejora continua. Especialista en diseño de procesos, indicadores y gobernanza. Experiencia internacional y manejo de stakeholders en consejos de administración.",
  skills: [
    "Liderazgo ejecutivo",
    "Operaciones",
    "Logística integral",
    "Negociación",
    "KPI / OKR",
    "SAP ERP",
    "Lean Six Sigma",
    "Gestión de cambio",
    "Presupuesto",
    "Compliance",
    "Supply chain",
    "Excel avanzado",
    "Power BI",
    "Gestión de crisis",
  ],
  experience: [
    {
      company: "Grupo Norte",
      role: "Directora de Operaciones",
      startDate: "2018",
      endDate: "Actual",
      description:
        "Responsable de planificación estratégica, presupuesto anual y coordinación con áreas de ventas, finanzas y tecnología. Impulsé proyectos de transformación digital, rediseñé procesos críticos y lideré la adopción de indicadores operativos con seguimiento semanal a la dirección general.",
    },
    {
      company: "LogiMex",
      role: "Gerente Senior de Supply Chain",
      startDate: "2012",
      endDate: "2018",
      description:
        "Responsable de planificación estratégica, presupuesto anual y coordinación con áreas de ventas, finanzas y tecnología. Impulsé proyectos de transformación digital, rediseñé procesos críticos y lideré la adopción de indicadores operativos con seguimiento semanal a la dirección general.",
    },
    {
      company: "Almacenes del Centro",
      role: "Jefa de Almacén Regional",
      startDate: "2005",
      endDate: "2012",
      description:
        "Responsable de planificación estratégica, presupuesto anual y coordinación con áreas de ventas, finanzas y tecnología. Impulsé proyectos de transformación digital, rediseñé procesos críticos y lideré la adopción de indicadores operativos con seguimiento semanal a la dirección general.",
    },
    {
      company: "Distribuidora Pacífico",
      role: "Coordinadora de Operaciones",
      startDate: "2000",
      endDate: "2005",
      description:
        "Responsable de planificación estratégica, presupuesto anual y coordinación con áreas de ventas, finanzas y tecnología. Impulsé proyectos de transformación digital, rediseñé procesos críticos y lideré la adopción de indicadores operativos con seguimiento semanal a la dirección general.",
    },
    {
      company: "Comercial Andina",
      role: "Analista de Operaciones",
      startDate: "1996",
      endDate: "2000",
      description:
        "Soporte a la planeación de demanda y control de inventarios. Elaboré reportes mensuales para la gerencia y acompañé auditorías internas.",
    },
  ],
  education: [
    {
      school: "ITESM",
      degree: "Maestría",
      field: "Administración de Empresas",
      startDate: "2008",
      endDate: "2010",
    },
    {
      school: "UNAM",
      degree: "Licenciatura",
      field: "Ingeniería Industrial",
      startDate: "1992",
      endDate: "1995",
    },
  ],
  includeReferences: false,
  references: [],
  photoData: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

/** Even denser — forces a second page; page 2 must open with a full section. */
const overflow: typeof dense = {
  ...dense,
  id: "pagination-overflow",
  skills: [
    ...dense.skills,
    "Coaching",
    "Inglés C1",
    "Tableau",
    "Scrum",
    "OKR facilitation",
    "Vendor management",
  ],
  experience: [
    ...dense.experience,
    {
      company: "Retail Sur",
      role: "Asistente de Operaciones",
      startDate: "1994",
      endDate: "1996",
      description:
        "Apoyo en inventario cíclico, recepción de mercancía y reportes diarios de merma. Coordiné turnos de personal operativo en temporada alta.",
    },
    {
      company: "Servicios Atlas",
      role: "Practicante de Logística",
      startDate: "1993",
      endDate: "1994",
      description:
        "Colaboré en el armado de rutas locales y el seguimiento de pedidos. Documenté procedimientos de almacén para el equipo de nuevos ingresos.",
    },
  ],
  education: [
    ...dense.education,
    {
      school: "Colbach",
      degree: "Bachillerato",
      field: "Físico-Matemático",
      startDate: "1989",
      endDate: "1992",
    },
  ],
};

async function pageTexts(buf: Buffer): Promise<string[]> {
  // pdfjs typings omit several runtime-safe DocumentInit flags used in Node.
  const doc = await getDocument({
    data: new Uint8Array(buf),
    disableWorker: true,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    pages.push(
      content.items
        .map((it) => ("str" in it ? String(it.str) : ""))
        .filter(Boolean)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim(),
    );
  }
  return pages;
}

/** Lone date / school-date fragments that look like the reported orphan. */
function looksLikeOrphanFragment(text: string): boolean {
  if (text.length > 160) return false;
  // e.g. "1992 – 1995" or "ITESM · 2008 – 2010" alone / nearly alone
  const dateOnly = /^\d{4}\s*[–-]\s*(?:\d{4}|Actual)\s*$/i.test(text);
  const schoolDate =
    /^[A-Za-zÁÉÍÓÚÑáéíóúñ .]{2,40}\s*·\s*\d{4}\s*[–-]\s*(?:\d{4}|Actual)\s*$/i.test(
      text,
    );
  return dateOnly || schoolDate;
}

function pageOpensWithSection(text: string): boolean {
  const head = text.slice(0, 80).toUpperCase();
  return (
    /HABILIDAD|FORMACI|EDUCACI|EXPERIEN|HISTORIAL|ACERCA|SOBRE|CONTACTO|RESUMEN|REFERENCI/.test(
      head,
    )
  );
}

/** Page 2 is acceptable if it carries a real block, not a dangling date. */
function acceptableContinuation(text: string): boolean {
  if (looksLikeOrphanFragment(text)) return false;
  if (pageOpensWithSection(text)) return true;
  // Complete experience / education entry that wrap={false} moved intact.
  if (text.length >= 120) return true;
  return /·|\d{4}/.test(text) && text.split(/\s+/).length >= 8;
}

async function main() {
  const outDir = "/tmp/cv-pagination";
  await mkdir(outDir, { recursive: true });
  let failed = false;

  console.log("— Dense CV (prefer 1 Letter page) —");
  for (const templateId of TEMPLATE_IDS) {
    const buf = await renderCvPdf({
      ...dense,
      templateId,
      accentColor: defaultAccentForTemplate(templateId),
    });
    const path = `${outDir}/dense-${templateId}.pdf`;
    await writeFile(path, buf);
    const pages = await pageTexts(buf);
    const orphan = pages.some(looksLikeOrphanFragment);
    const ok = pages.length === 1 && !orphan;
    console.log(
      `${templateId}: ${pages.length} page(s)${orphan ? " ORPHAN" : ""} → ${ok ? "OK" : "BAD"}`,
    );
    if (!ok) failed = true;
  }

  console.log("\n— Overflow CV (page 2 must be a full section, not a date line) —");
  for (const templateId of ["cutout", "twocolumn", "sidebar", "rose"] as const) {
    const buf = await renderCvPdf({
      ...overflow,
      templateId,
      accentColor: defaultAccentForTemplate(templateId),
    });
    const path = `${outDir}/overflow-${templateId}.pdf`;
    await writeFile(path, buf);
    const pages = await pageTexts(buf);
    const orphan = pages.some(looksLikeOrphanFragment);
    const page2ok =
      pages.length === 1 ||
      (pages.length >= 2 && acceptableContinuation(pages[1]));
    const ok = !orphan && page2ok;
    console.log(
      `${templateId}: ${pages.length} page(s)${orphan ? " ORPHAN" : ""}${
        pages.length > 1 ? ` p2="${pages[1].slice(0, 60)}…"` : ""
      } → ${ok ? "OK" : "BAD"}`,
    );
    if (!ok) failed = true;
  }

  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
