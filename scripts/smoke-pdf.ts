import { writeFile, mkdir } from "node:fs/promises";
import { renderCvPdf } from "../src/lib/pdf";
import type { CvRecord } from "../src/lib/types";
import {
  TEMPLATE_IDS,
  defaultAccentForTemplate,
} from "../src/lib/templates";
import {
  PDF_PAGE_HEIGHT_PT,
  PDF_PAGE_WIDTH_PT,
} from "../src/lib/pdf-shared";

/** US Letter MediaBox: [0 0 612 792] */
function assertLetterPage(buffer: Buffer, label: string): boolean {
  const ascii = buffer.toString("latin1");
  const boxes = [...ascii.matchAll(/\/MediaBox\s*\[\s*([^\]]+)\]/g)].map(
    (m) => m[1].trim().split(/\s+/).map(Number),
  );
  if (boxes.length === 0) {
    console.error(`${label}: no MediaBox found`);
    return false;
  }
  for (const box of boxes) {
    const [x0, y0, x1, y1] = box;
    const w = Math.round(x1 - x0);
    const h = Math.round(y1 - y0);
    if (w !== PDF_PAGE_WIDTH_PT || h !== PDF_PAGE_HEIGHT_PT) {
      console.error(
        `${label}: MediaBox ${box.join(" ")} → ${w}×${h} pt (want ${PDF_PAGE_WIDTH_PT}×${PDF_PAGE_HEIGHT_PT} Letter)`,
      );
      return false;
    }
  }
  return true;
}

const sample: Omit<CvRecord, "templateId" | "accentColor"> = {
  id: "smoke-test",
  fullName: "Ana Sofía Méndez",
  email: "ana.mendez@example.com",
  phone: "+52 55 1234 5678",
  location: "Ciudad de México",
  headline: "Diseñadora de producto · sistemas de diseño",
  summary:
    "Diseñadora con foco en productos digitales y sistemas de componentes. Combino investigación con prototipos de alta fidelidad y trabajo cercano a ingeniería.",
  skills: ["Figma", "Design systems", "Investigación UX", "Prototipado", "HTML/CSS"],
  experience: [
    {
      company: "Norte Digital",
      role: "Product Designer",
      startDate: "2022",
      endDate: "Actual",
      description:
        "Lideré el sistema de diseño compartido entre web y móvil. Reduje el tiempo de entrega de features en un 30%.",
    },
    {
      company: "Estudio Lumen",
      role: "UI Designer",
      startDate: "2019",
      endDate: "2022",
      description:
        "Diseñé interfaces para startups de fintech y educación. Coordiné workshops con stakeholders.",
    },
  ],
  education: [
    {
      school: "UNAM",
      degree: "Licenciatura",
      field: "Diseño y Comunicación Visual",
      startDate: "2014",
      endDate: "2018",
    },
  ],
  includeReferences: true,
  references: [
    {
      name: "Laura Campos",
      relationship: "Jefa directa",
      company: "Norte Digital",
      phone: "+52 55 1111 2222",
      email: "laura.campos@example.com",
    },
  ],
  photoData: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

async function main() {
  const outDir = "/tmp/cv-smoke";
  await mkdir(outDir, { recursive: true });

  for (const templateId of TEMPLATE_IDS) {
    const buffer = await renderCvPdf({
      ...sample,
      templateId,
      accentColor: defaultAccentForTemplate(templateId),
    });
    const path = `${outDir}/cv-${templateId}.pdf`;
    await writeFile(path, buffer);
    const ok = buffer.subarray(0, 4).toString("utf8") === "%PDF";
    const letter = assertLetterPage(buffer, templateId);
    console.log(
      `${templateId}: ${buffer.length} bytes → ${path} ${ok && letter ? "OK Letter" : "BAD"}`,
    );
    if (!ok || !letter) process.exitCode = 1;
  }

  // Accent override smoke on sidebar
  const tinted = await renderCvPdf({
    ...sample,
    templateId: "sidebar",
    accentColor: "#c08f7e",
  });
  const tintPath = `${outDir}/cv-sidebar-rose-accent.pdf`;
  await writeFile(tintPath, tinted);
  const tintOk =
    tinted.subarray(0, 4).toString("utf8") === "%PDF" &&
    assertLetterPage(tinted, "sidebar@#c08f7e");
  console.log(
    `sidebar@#c08f7e: ${tinted.length} bytes → ${tintPath} ${tintOk ? "OK Letter" : "BAD"}`,
  );
  if (!tintOk) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
