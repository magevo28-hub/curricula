import { writeFile, mkdir } from "node:fs/promises";
import { renderCvPdf } from "../src/lib/pdf";
import type { CvRecord } from "../src/lib/types";
import {
  TEMPLATE_IDS,
  defaultAccentForTemplate,
} from "../src/lib/templates";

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
    console.log(
      `${templateId}: ${buffer.length} bytes → ${path} ${ok ? "OK" : "BAD"}`,
    );
    if (!ok) process.exitCode = 1;
  }

  // Accent override smoke on sidebar
  const tinted = await renderCvPdf({
    ...sample,
    templateId: "sidebar",
    accentColor: "#c08f7e",
  });
  const tintPath = `${outDir}/cv-sidebar-rose-accent.pdf`;
  await writeFile(tintPath, tinted);
  const tintOk = tinted.subarray(0, 4).toString("utf8") === "%PDF";
  console.log(
    `sidebar@#c08f7e: ${tinted.length} bytes → ${tintPath} ${tintOk ? "OK" : "BAD"}`,
  );
  if (!tintOk) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
