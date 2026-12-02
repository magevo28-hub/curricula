export type ExperienceItem = {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
};

export type EducationItem = {
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
};

export type CvInput = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  summary: string;
  skills: string[];
  experience: ExperienceItem[];
  education: EducationItem[];
};

export type CvRecord = CvInput & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

export type CvRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  location: string;
  headline: string;
  summary: string;
  skills: string[] | null;
  experience: ExperienceItem[] | string | null;
  education: EducationItem[] | string | null;
  created_at: Date | string;
  updated_at: Date | string;
};

export function emptyExperience(): ExperienceItem {
  return {
    company: "",
    role: "",
    startDate: "",
    endDate: "",
    description: "",
  };
}

export function emptyEducation(): EducationItem {
  return {
    school: "",
    degree: "",
    field: "",
    startDate: "",
    endDate: "",
  };
}

export function emptyCv(): CvInput {
  return {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    headline: "",
    summary: "",
    skills: [],
    experience: [emptyExperience()],
    education: [emptyEducation()],
  };
}

function parseJsonArray<T>(value: T[] | string | null | undefined): T[] {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as unknown;
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function rowToCv(row: CvRow): CvRecord {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    location: row.location,
    headline: row.headline,
    summary: row.summary,
    skills: Array.isArray(row.skills) ? row.skills : [],
    experience: parseJsonArray<ExperienceItem>(row.experience),
    education: parseJsonArray<EducationItem>(row.education),
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  };
}

export function normalizeCvInput(body: unknown): CvInput {
  const raw = (body ?? {}) as Partial<CvInput> & { full_name?: string };
  const fullName = String(raw.fullName ?? raw.full_name ?? "").trim();
  if (!fullName) {
    throw new Error("El nombre es obligatorio");
  }

  const skills = Array.isArray(raw.skills)
    ? raw.skills.map((s) => String(s).trim()).filter(Boolean)
    : typeof raw.skills === "string"
      ? String(raw.skills)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const experience = Array.isArray(raw.experience)
    ? raw.experience.map((item) => ({
        company: String(item?.company ?? "").trim(),
        role: String(item?.role ?? "").trim(),
        startDate: String(item?.startDate ?? "").trim(),
        endDate: String(item?.endDate ?? "").trim(),
        description: String(item?.description ?? "").trim(),
      }))
    : [];

  const education = Array.isArray(raw.education)
    ? raw.education.map((item) => ({
        school: String(item?.school ?? "").trim(),
        degree: String(item?.degree ?? "").trim(),
        field: String(item?.field ?? "").trim(),
        startDate: String(item?.startDate ?? "").trim(),
        endDate: String(item?.endDate ?? "").trim(),
      }))
    : [];

  return {
    fullName,
    email: String(raw.email ?? "").trim(),
    phone: String(raw.phone ?? "").trim(),
    location: String(raw.location ?? "").trim(),
    headline: String(raw.headline ?? "").trim(),
    summary: String(raw.summary ?? "").trim(),
    skills,
    experience,
    education,
  };
}
