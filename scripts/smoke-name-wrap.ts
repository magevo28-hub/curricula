/**
 * Renders every template with a long Spanish name and asserts the PDF
 * content streams do not mid-word-hyphenate tokens (e.g. "Ros-ales").
 */
import { writeFile, mkdir } from "node:fs/promises";
import { inflateSync } from "node:zlib";
import { renderCvPdf } from "../src/lib/pdf";
import type { CvRecord } from "../src/lib/types";
import {
  TEMPLATE_IDS,
  defaultAccentForTemplate,
} from "../src/lib/templates";
import { nameLines } from "../src/lib/pdf-shared";

const LONG_NAME = "Magdiel Romero Rosales";

const sample: Omit<CvRecord, "templateId" | "accentColor"> = {
  id: "name-wrap-smoke",
  fullName: LONG_NAME,
  email: "magdiel@example.com",
  phone: "+52 55 1234 5678",
  location: "Ciudad de México",
  headline: "Ingeniero de software · fullstack",
  summary: "Perfil de prueba para verificar que el nombre no se corte con guión.",
  skills: ["TypeScript", "Next.js", "Postgres"],
  experience: [
    {
      company: "Atlas Labs",
      role: "Software Engineer",
      startDate: "2021",
      endDate: "Actual",
      description: "APIs y dashboards internos.",
    },
  ],
  education: [
    {
      school: "ITESO",
      degree: "Ingeniería",
      field: "Sistemas",
      startDate: "2016",
      endDate: "2020",
    },
  ],
  includeReferences: false,
  references: [],
  photoData: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function decompressPdf(buffer: Buffer): string {
  const parts: Buffer[] = [];
  const re = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  const ascii = buffer.toString("latin1");
  let match: RegExpExecArray | null;
  while ((match = re.exec(ascii))) {
    const raw = Buffer.from(match[1], "latin1");
    try {
      parts.push(inflateSync(raw));
    } catch {
      parts.push(raw);
    }
  }
  return Buffer.concat(parts).toString("latin1");
}

/** Pull decoded text fragments from hex / paren PDF string ops. */
function extractTextFragments(stream: string): string {
  const chunks: string[] = [];
  for (const m of stream.matchAll(/<([0-9A-Fa-f]+)>/g)) {
    try {
      chunks.push(Buffer.from(m[1], "hex").toString("latin1"));
    } catch {
      /* ignore bad hex */
    }
  }
  for (const m of stream.matchAll(/\((?:\\.|[^\\)])*\)/g)) {
    chunks.push(
      m[0]
        .slice(1, -1)
        .replace(/\\([nrtbf()\\])/g, (_, c: string) => {
          const map: Record<string, string> = {
            n: "\n",
            r: "\r",
            t: "\t",
            b: "\b",
            f: "\f",
            "(": "(",
            ")": ")",
            "\\": "\\",
          };
          return map[c] ?? c;
        }),
    );
  }
  return chunks.join("");
}

function assertNameLines(): void {
  const lines = nameLines(LONG_NAME);
  if (lines.join(" ") !== LONG_NAME) {
    throw new Error(`nameLines dropped tokens: ${JSON.stringify(lines)}`);
  }
  console.log(`nameLines(${LONG_NAME}) → ${JSON.stringify(lines)}`);
}

async function main() {
  assertNameLines();
  const outDir = "/tmp/cv-name-wrap";
  await mkdir(outDir, { recursive: true });

  const tokens = LONG_NAME.split(/\s+/);
  let failed = false;

  for (const templateId of TEMPLATE_IDS) {
    const buffer = await renderCvPdf({
      ...sample,
      templateId,
      accentColor: defaultAccentForTemplate(templateId),
    });
    const path = `${outDir}/cv-${templateId}-longname.pdf`;
    await writeFile(path, buffer);

    const okPdf = buffer.subarray(0, 4).toString("utf8") === "%PDF";
    const stream = decompressPdf(buffer);
    const text = extractTextFragments(stream);
    const upper = text.toUpperCase();

    const missing = tokens.filter((t) => !upper.includes(t.toUpperCase()));
    // Mid-word hyphenation leaves a hyphen glued to a name fragment
    const hyphenHits = [
      ...text.matchAll(
        new RegExp(
          `([A-Za-zÁÉÍÓÚáéíóúÑñ]{2,})-([A-Za-zÁÉÍÓÚáéíóúÑñ]{2,})`,
          "g",
        ),
      ),
    ]
      .map((m) => m[0])
      .filter((pair) => {
        const [a, b] = pair.split("-");
        return tokens.some(
          (t) =>
            t.toLowerCase().startsWith(a.toLowerCase()) &&
            t.toLowerCase().endsWith(b.toLowerCase()) &&
            t.length > a.length,
        );
      });

    const status =
      okPdf && missing.length === 0 && hyphenHits.length === 0 ? "OK" : "BAD";
    if (status === "BAD") failed = true;
    console.log(
      `${templateId}: ${buffer.length}B → ${path} ${status}` +
        (missing.length ? ` missing=${missing.join(",")}` : "") +
        (hyphenHits.length ? ` hyphens=${hyphenHits.join(",")}` : ""),
    );
  }

  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
