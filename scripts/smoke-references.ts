import { writeFile, mkdir } from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { renderCvPdf } from "../src/lib/pdf";
import type { CvRecord } from "../src/lib/types";
import {
  TEMPLATE_IDS,
  defaultAccentForTemplate,
} from "../src/lib/templates";

const base: Omit<CvRecord, "templateId" | "accentColor"> = {
  id: "refs-check",
  fullName: "Ana Sofía Méndez",
  email: "ana@example.com",
  phone: "+52 55 1234 5678",
  location: "CDMX",
  headline: "Diseñadora",
  summary: "Perfil corto de prueba.",
  skills: ["Figma", "TypeScript"],
  experience: [
    {
      company: "Norte",
      role: "Designer",
      startDate: "2022",
      endDate: "Actual",
      description: "Sistemas.",
    },
  ],
  education: [
    {
      school: "UNAM",
      degree: "Licenciatura",
      field: "Diseño",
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
      email: "laura@example.com",
    },
    {
      name: "Carlos Ruiz",
      relationship: "Colega",
      company: "",
      phone: "",
      email: "carlos@example.com",
    },
  ],
  photoData: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

async function textOf(buf: Buffer): Promise<string> {
  const doc = await getDocument({
    data: new Uint8Array(buf),
    disableWorker: true,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any).promise;
  let out = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    out +=
      content.items
        .map((it) => ("str" in it ? String(it.str) : ""))
        .join(" ") + "\n";
  }
  return out.replace(/\s+/g, " ");
}

async function main() {
  await mkdir("/tmp/cv-refs", { recursive: true });
  let failed = false;
  for (const id of TEMPLATE_IDS) {
    const on = await renderCvPdf({
      ...base,
      templateId: id,
      accentColor: defaultAccentForTemplate(id),
    });
    const off = await renderCvPdf({
      ...base,
      includeReferences: false,
      templateId: id,
      accentColor: defaultAccentForTemplate(id),
    });
    await writeFile(`/tmp/cv-refs/${id}-on.pdf`, on);
    await writeFile(`/tmp/cv-refs/${id}-off.pdf`, off);
    const ton = await textOf(on);
    const toff = await textOf(off);
    // Section titles may be letter-spaced ("R E F E R E N C I A S").
    const refsHeading = /R\s*E\s*F\s*E\s*R\s*E\s*N\s*C\s*I\s*A\s*S/i;
    const hasOn = refsHeading.test(ton) && /Laura Campos/.test(ton);
    const hasOff = refsHeading.test(toff) || /Laura Campos/.test(toff);
    console.log(
      `${id}: on=${hasOn ? "OK" : "BAD"} off-omitted=${!hasOff ? "OK" : "BAD"}`,
    );
    if (!hasOn || hasOff) failed = true;
  }
  if (failed) process.exitCode = 1;
  else console.log("all templates OK");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
