import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import {
  type CvInput,
  type CvRecord,
  type CvRow,
  rowToCv,
} from "@/lib/types";

export async function listCvs(query?: string): Promise<CvRecord[]> {
  await ensureSeed();
  const q = query?.trim();
  if (q) {
    const rows = await sql<CvRow>(
      `select * from cvs
       where lower(full_name) like lower($1)
       order by updated_at desc`,
      [`%${q}%`],
    );
    return rows.map(rowToCv);
  }
  const rows = await sql<CvRow>(
    `select * from cvs order by updated_at desc`,
  );
  return rows.map(rowToCv);
}

export async function getCv(id: string): Promise<CvRecord | null> {
  await ensureSeed();
  const rows = await sql<CvRow>(`select * from cvs where id = $1`, [id]);
  return rows[0] ? rowToCv(rows[0]) : null;
}

export async function createCv(input: CvInput): Promise<CvRecord> {
  await ensureSeed();
  return insertCv(input);
}

export async function updateCv(
  id: string,
  input: CvInput,
): Promise<CvRecord | null> {
  await ensureSeed();
  const rows = await sql<CvRow>(
    `update cvs set
      full_name = $2,
      email = $3,
      phone = $4,
      location = $5,
      headline = $6,
      summary = $7,
      skills = $8,
      experience = $9::jsonb,
      education = $10::jsonb,
      updated_at = now()
    where id = $1
    returning *`,
    [
      id,
      input.fullName,
      input.email,
      input.phone,
      input.location,
      input.headline,
      input.summary,
      input.skills,
      JSON.stringify(input.experience),
      JSON.stringify(input.education),
    ],
  );
  return rows[0] ? rowToCv(rows[0]) : null;
}

export async function deleteCv(id: string): Promise<boolean> {
  await ensureSeed();
  const rows = await sql<{ id: string }>(
    `delete from cvs where id = $1 returning id`,
    [id],
  );
  return rows.length > 0;
}

async function insertCv(input: CvInput): Promise<CvRecord> {
  const id = randomUUID();
  const rows = await sql<CvRow>(
    `insert into cvs (
      id, full_name, email, phone, location, headline, summary,
      skills, experience, education
    ) values (
      $1, $2, $3, $4, $5, $6, $7,
      $8, $9::jsonb, $10::jsonb
    )
    returning *`,
    [
      id,
      input.fullName,
      input.email,
      input.phone,
      input.location,
      input.headline,
      input.summary,
      input.skills,
      JSON.stringify(input.experience),
      JSON.stringify(input.education),
    ],
  );
  return rowToCv(rows[0]);
}

type SeedGlobal = { __cvBuilderSeed?: Promise<void> };
const seedGlobal = globalThis as typeof globalThis & SeedGlobal;

async function ensureSeed(): Promise<void> {
  seedGlobal.__cvBuilderSeed ??= seedIfEmpty().catch((error: unknown) => {
    seedGlobal.__cvBuilderSeed = undefined;
    throw error;
  });
  await seedGlobal.__cvBuilderSeed;
}

async function seedIfEmpty(): Promise<void> {
  const countRows = await sql<{ count: string | number }>(
    `select count(*)::int as count from cvs`,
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
    },
  ];

  for (const sample of samples) {
    await insertCv(sample);
  }
}
