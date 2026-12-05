import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import { DEFAULT_TEMPLATE_ID } from "@/lib/templates";
import {
  type CvInput,
  type CvRecord,
  type CvRow,
  rowToCv,
} from "@/lib/types";

export async function listCvs(
  ownerId: string,
  query?: string,
): Promise<CvRecord[]> {
  await ensureSeed(ownerId);
  const q = query?.trim();
  if (q) {
    const rows = await sql<CvRow>(
      `select * from cvs
       where owner_id = $1
         and lower(full_name) like lower($2)
       order by updated_at desc`,
      [ownerId, `%${q}%`],
    );
    return rows.map(rowToCv);
  }
  const rows = await sql<CvRow>(
    `select * from cvs
     where owner_id = $1
     order by updated_at desc`,
    [ownerId],
  );
  return rows.map(rowToCv);
}

export async function getCv(
  ownerId: string,
  id: string,
): Promise<CvRecord | null> {
  await ensureSeed(ownerId);
  const rows = await sql<CvRow>(
    `select * from cvs where id = $1 and owner_id = $2`,
    [id, ownerId],
  );
  return rows[0] ? rowToCv(rows[0]) : null;
}

export async function createCv(
  ownerId: string,
  input: CvInput,
): Promise<CvRecord> {
  await ensureSeed(ownerId);
  return insertCv(ownerId, input);
}

export async function updateCv(
  ownerId: string,
  id: string,
  input: CvInput,
): Promise<CvRecord | null> {
  await ensureSeed(ownerId);
  const rows = await sql<CvRow>(
    `update cvs set
      full_name = $3,
      email = $4,
      phone = $5,
      location = $6,
      headline = $7,
      summary = $8,
      skills = $9,
      experience = $10::jsonb,
      education = $11::jsonb,
      include_references = $12,
      cv_references = $13::jsonb,
      template_id = $14,
      accent_color = $15,
      photo_data = $16,
      updated_at = now()
    where id = $1 and owner_id = $2
    returning *`,
    [
      id,
      ownerId,
      input.fullName,
      input.email,
      input.phone,
      input.location,
      input.headline,
      input.summary,
      input.skills,
      JSON.stringify(input.experience),
      JSON.stringify(input.education),
      input.includeReferences,
      JSON.stringify(input.references),
      input.templateId,
      input.accentColor,
      input.photoData,
    ],
  );
  return rows[0] ? rowToCv(rows[0]) : null;
}

export async function deleteCv(
  ownerId: string,
  id: string,
): Promise<boolean> {
  await ensureSeed(ownerId);
  const rows = await sql<{ id: string }>(
    `delete from cvs where id = $1 and owner_id = $2 returning id`,
    [id, ownerId],
  );
  return rows.length > 0;
}

async function insertCv(
  ownerId: string,
  input: CvInput,
): Promise<CvRecord> {
  const id = randomUUID();
  const rows = await sql<CvRow>(
    `insert into cvs (
      id, owner_id, full_name, email, phone, location, headline, summary,
      skills, experience, education, include_references, cv_references,
      template_id, accent_color, photo_data
    ) values (
      $1, $2, $3, $4, $5, $6, $7, $8,
      $9, $10::jsonb, $11::jsonb, $12, $13::jsonb,
      $14, $15, $16
    )
    returning *`,
    [
      id,
      ownerId,
      input.fullName,
      input.email,
      input.phone,
      input.location,
      input.headline,
      input.summary,
      input.skills,
      JSON.stringify(input.experience),
      JSON.stringify(input.education),
      input.includeReferences,
      JSON.stringify(input.references),
      input.templateId || DEFAULT_TEMPLATE_ID,
      input.accentColor,
      input.photoData,
    ],
  );
  return rowToCv(rows[0]);
}

type SeedGlobal = { __cvBuilderSeed?: Map<string, Promise<void>> };
const seedGlobal = globalThis as typeof globalThis & SeedGlobal;

async function ensureSeed(ownerId: string): Promise<void> {
  seedGlobal.__cvBuilderSeed ??= new Map();
  const map = seedGlobal.__cvBuilderSeed;
  let pending = map.get(ownerId);
  if (!pending) {
    pending = seedIfEmpty(ownerId).catch((error: unknown) => {
      map.delete(ownerId);
      throw error;
    });
    map.set(ownerId, pending);
  }
  await pending;
}

async function seedIfEmpty(ownerId: string): Promise<void> {
  const countRows = await sql<{ count: string | number }>(
    `select count(*)::int as count from cvs where owner_id = $1`,
    [ownerId],
  );
  const count = Number(countRows[0]?.count ?? 0);
  if (count > 0) return;

  const samples: CvInput[] = [
    {
      fullName: "Ana Sofía Méndez",
      email: "ana.mendez@example.com",
      phone: "+52 55 1234 5678",
      location: "Ciudad de México",
      headline: "Diseñadora de producto · sistemas de diseño",
      summary:
        "Diseñadora con foco en productos digitales y sistemas de componentes. Combino investigación con prototipos de alta fidelidad y trabajo cercano a ingeniería.",
      skills: [
        "Figma",
        "Design systems",
        "Investigación UX",
        "Prototipado",
        "HTML/CSS",
      ],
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
      includeReferences: false,
      references: [],
      templateId: "sidebar",
      accentColor: "#3a6ea5",
      photoData: null,
    },
    {
      fullName: "Luis Herrera Campos",
      email: "luis.herrera@example.com",
      phone: "+52 33 9876 5432",
      location: "Guadalajara, Jalisco",
      headline: "Ingeniero de software · fullstack",
      summary:
        "Desarrollador fullstack con experiencia en TypeScript, APIs y bases de datos. Me gusta construir herramientas internas claras y mantenibles.",
      skills: ["TypeScript", "Next.js", "Postgres", "Node.js", "Pruebas"],
      experience: [
        {
          company: "Atlas Labs",
          role: "Software Engineer",
          startDate: "2021",
          endDate: "Actual",
          description:
            "Construí dashboards internos y APIs REST. Introduje migraciones versionadas y entornos de preview.",
        },
      ],
      education: [
        {
          school: "ITESO",
          degree: "Ingeniería",
          field: "Sistemas Computacionales",
          startDate: "2016",
          endDate: "2020",
        },
      ],
      includeReferences: false,
      references: [],
      templateId: "navy",
      accentColor: "#1a3a5c",
      photoData: null,
    },
  ];

  for (const sample of samples) {
    await insertCv(ownerId, sample);
  }
}
