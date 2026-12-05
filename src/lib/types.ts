import {
  DEFAULT_TEMPLATE_ID,
  defaultAccentForTemplate,
  resolveTemplateId,
  type TemplateId,
} from "@/lib/templates";
import { resolveAccentColor } from "@/lib/colors";

export type { TemplateId };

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

export type ReferenceItem = {
  name: string;
  /** Relación o puesto, p. ej. «Jefe directo» / «Gerente de producto» */
  relationship: string;
  company: string;
  phone: string;
  email: string;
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
  /** When false, references are omitted from the PDF even if stored. */
  includeReferences: boolean;
  references: ReferenceItem[];
  templateId: TemplateId;
  /** Hex accent used by PDF templates, e.g. #3a6ea5 */
  accentColor: string;
  /** JPEG/PNG data URL, or null/empty when cleared */
  photoData: string | null;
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
  include_references?: boolean | null;
  cv_references?: ReferenceItem[] | string | null;
  template_id?: string | null;
  accent_color?: string | null;
  photo_data?: string | null;
  created_at: Date | string;
  updated_at: Date | string;
};

/** Max characters for a stored photo data URL (~450KB JPEG). */
export const MAX_PHOTO_DATA_LENGTH = 650_000;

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

export function emptyReference(): ReferenceItem {
  return {
    name: "",
    relationship: "",
    company: "",
    phone: "",
    email: "",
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
    includeReferences: false,
    references: [emptyReference()],
    templateId: DEFAULT_TEMPLATE_ID,
    accentColor: defaultAccentForTemplate(DEFAULT_TEMPLATE_ID),
    photoData: null,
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

function normalizePhotoData(value: unknown): string | null {
  if (value == null || value === "") return null;
  const raw = String(value).trim();
  if (!raw) return null;
  if (!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(raw)) {
    throw new Error("La foto debe ser una imagen JPEG, PNG o WebP");
  }
  if (raw.length > MAX_PHOTO_DATA_LENGTH) {
    throw new Error("La foto es demasiado grande; recórtala o reduce la calidad");
  }
  return raw;
}

export function rowToCv(row: CvRow): CvRecord {
  const templateId = resolveTemplateId(row.template_id);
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
    includeReferences: Boolean(row.include_references),
    references: parseJsonArray<ReferenceItem>(row.cv_references),
    templateId,
    accentColor: resolveAccentColor(
      row.accent_color,
      defaultAccentForTemplate(templateId),
    ),
    photoData: row.photo_data ? String(row.photo_data) : null,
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
  const raw = (body ?? {}) as Partial<CvInput> & {
    full_name?: string;
    template_id?: string;
    accent_color?: string;
    photo_data?: string | null;
    include_references?: boolean;
    cv_references?: ReferenceItem[];
  };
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

  const referencesRaw = Array.isArray(raw.references)
    ? raw.references
    : Array.isArray(raw.cv_references)
      ? raw.cv_references
      : [];
  const references = referencesRaw.map((item) => ({
    name: String(item?.name ?? "").trim(),
    relationship: String(item?.relationship ?? "").trim(),
    company: String(item?.company ?? "").trim(),
    phone: String(item?.phone ?? "").trim(),
    email: String(item?.email ?? "").trim(),
  }));

  const includeReferences = Boolean(
    raw.includeReferences ?? raw.include_references,
  );

  const templateId = resolveTemplateId(raw.templateId ?? raw.template_id);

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
    includeReferences,
    references,
    templateId,
    accentColor: resolveAccentColor(
      raw.accentColor ?? raw.accent_color,
      defaultAccentForTemplate(templateId),
    ),
    photoData: normalizePhotoData(
      raw.photoData !== undefined ? raw.photoData : raw.photo_data,
    ),
  };
}
