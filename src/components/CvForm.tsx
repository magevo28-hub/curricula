"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { PhotoEditor } from "@/components/PhotoEditor";
import { TemplateThumbnail } from "@/components/TemplateThumbnail";
import { ACCENT_PALETTE, resolveAccentColor } from "@/lib/colors";
import {
  TEMPLATES,
  defaultAccentForTemplate,
  type TemplateId,
} from "@/lib/templates";
import {
  emptyCv,
  emptyEducation,
  emptyExperience,
  emptyReference,
  type CvInput,
  type CvRecord,
  type EducationItem,
  type ExperienceItem,
  type ReferenceItem,
} from "@/lib/types";

type Props = {
  initial?: CvRecord;
};

export function CvForm({ initial }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<CvInput>(
    initial
      ? {
          fullName: initial.fullName,
          email: initial.email,
          phone: initial.phone,
          location: initial.location,
          headline: initial.headline,
          summary: initial.summary,
          skills: initial.skills,
          experience:
            initial.experience.length > 0
              ? initial.experience
              : [emptyExperience()],
          education:
            initial.education.length > 0
              ? initial.education
              : [emptyEducation()],
          includeReferences: initial.includeReferences,
          references:
            initial.references.length > 0
              ? initial.references
              : [emptyReference()],
          templateId: initial.templateId,
          accentColor: initial.accentColor,
          photoData: initial.photoData,
        }
      : emptyCv(),
  );
  const [skillsText, setSkillsText] = useState(initial?.skills.join(", ") ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateField<K extends keyof CvInput>(key: K, value: CvInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function selectTemplate(id: TemplateId) {
    setForm((prev) => {
      const suggested = defaultAccentForTemplate(id);
      const stillDefault =
        prev.accentColor === defaultAccentForTemplate(prev.templateId);
      return {
        ...prev,
        templateId: id,
        accentColor: stillDefault ? suggested : prev.accentColor,
      };
    });
  }

  function updateExperience(index: number, patch: Partial<ExperienceItem>) {
    setForm((prev) => ({
      ...prev,
      experience: prev.experience.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }));
  }

  function updateEducation(index: number, patch: Partial<EducationItem>) {
    setForm((prev) => ({
      ...prev,
      education: prev.education.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }));
  }

  function updateReference(index: number, patch: Partial<ReferenceItem>) {
    setForm((prev) => ({
      ...prev,
      references: prev.references.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    }));
  }

  function setIncludeReferences(checked: boolean) {
    setForm((prev) => ({
      ...prev,
      includeReferences: checked,
      references:
        checked && prev.references.length === 0
          ? [emptyReference()]
          : prev.references,
    }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const payload: CvInput = {
      ...form,
      accentColor: resolveAccentColor(
        form.accentColor,
        defaultAccentForTemplate(form.templateId),
      ),
      skills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      const res = await fetch(
        initial ? `/api/cvs/${initial.id}` : "/api/cvs",
        {
          method: initial ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as CvRecord & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Error al guardar");
      }
      router.push(`/cvs/${data.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar");
      setSaving(false);
    }
  }

  const accent = resolveAccentColor(
    form.accentColor,
    defaultAccentForTemplate(form.templateId),
  );

  return (
    <form className="cv-form" onSubmit={onSubmit}>
      <section className="form-panel">
        <h2>Plantilla PDF</h2>
        <p className="section-hint">
          Elige el diseño del PDF. La miniatura muestra la estructura real.
        </p>
        <div className="template-grid" role="radiogroup" aria-label="Plantilla">
          {TEMPLATES.map((template) => {
            const selected = form.templateId === template.id;
            const previewAccent = selected ? accent : template.defaultAccent;
            return (
              <button
                key={template.id}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`template-card${selected ? " is-selected" : ""}`}
                onClick={() => selectTemplate(template.id as TemplateId)}
              >
                <TemplateThumbnail
                  layout={template.layout}
                  accent={previewAccent}
                  selected={selected}
                />
                <span className="template-card-body">
                  <strong>{template.name}</strong>
                  <span>{template.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="form-panel">
        <h2>Color de acento</h2>
        <p className="section-hint">
          Se aplica a barras, laterales y títulos del PDF. Se guarda con el
          currículum.
        </p>
        <div className="accent-picker" role="group" aria-label="Color de acento">
          {ACCENT_PALETTE.map((swatch) => {
            const selected = accent === swatch.hex;
            return (
              <button
                key={swatch.id}
                type="button"
                className={`accent-swatch${selected ? " is-selected" : ""}`}
                style={{ background: swatch.hex }}
                aria-label={swatch.label}
                aria-pressed={selected}
                title={swatch.label}
                onClick={() => updateField("accentColor", swatch.hex)}
              />
            );
          })}
          <label className="accent-custom">
            <span className="sr-only">Color personalizado</span>
            <input
              type="color"
              value={accent}
              onChange={(e) => updateField("accentColor", e.target.value)}
              aria-label="Color personalizado"
            />
            <span>Personalizado</span>
          </label>
        </div>
      </section>

      <section className="form-panel">
        <h2>Foto de perfil</h2>
        <p className="section-hint">
          Sube, recorta y ajusta brillo, contraste y saturación. Usa «Quitar
          fondo» para un recorte PNG transparente (ideal con la plantilla Cutout
          header).
        </p>
        <PhotoEditor
          value={form.photoData}
          onChange={(photoData) => updateField("photoData", photoData)}
        />
      </section>

      <section className="form-panel">
        <h2>Datos personales</h2>
        <p className="section-hint">Lo esencial para identificar el currículum.</p>
        <div className="field-grid">
          <label className="field full">
            <span>Nombre completo</span>
            <input
              required
              value={form.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
              placeholder="Ana Sofía Méndez"
            />
          </label>
          <label className="field">
            <span>Correo</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="ana@ejemplo.com"
            />
          </label>
          <label className="field">
            <span>Teléfono</span>
            <input
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="+52 …"
            />
          </label>
          <label className="field">
            <span>Ubicación</span>
            <input
              value={form.location}
              onChange={(e) => updateField("location", e.target.value)}
              placeholder="Ciudad de México"
            />
          </label>
          <label className="field full">
            <span>Titular profesional</span>
            <input
              value={form.headline}
              onChange={(e) => updateField("headline", e.target.value)}
              placeholder="Diseñadora de producto · sistemas de diseño"
            />
          </label>
          <label className="field full">
            <span>Resumen</span>
            <textarea
              rows={4}
              value={form.summary}
              onChange={(e) => updateField("summary", e.target.value)}
              placeholder="Una o dos frases sobre tu perfil y enfoque."
            />
          </label>
        </div>
      </section>

      <section className="form-panel">
        <div className="panel-head">
          <div>
            <h2>Experiencia</h2>
            <p className="section-hint">Roles recientes, del más reciente al más antiguo.</p>
          </div>
          <button
            type="button"
            className="btn ghost"
            onClick={() =>
              updateField("experience", [...form.experience, emptyExperience()])
            }
          >
            Añadir
          </button>
        </div>
        <div className="stack">
          {form.experience.map((item, index) => (
            <div className="entry-block" key={index}>
              <div className="entry-top">
                <span className="entry-label">Puesto {index + 1}</span>
                {form.experience.length > 1 ? (
                  <button
                    type="button"
                    className="btn text"
                    onClick={() =>
                      updateField(
                        "experience",
                        form.experience.filter((_, i) => i !== index),
                      )
                    }
                  >
                    Quitar
                  </button>
                ) : null}
              </div>
              <div className="field-grid">
                <label className="field">
                  <span>Puesto</span>
                  <input
                    value={item.role}
                    onChange={(e) =>
                      updateExperience(index, { role: e.target.value })
                    }
                  />
                </label>
                <label className="field">
                  <span>Empresa</span>
                  <input
                    value={item.company}
                    onChange={(e) =>
                      updateExperience(index, { company: e.target.value })
                    }
                  />
                </label>
                <label className="field">
                  <span>Desde</span>
                  <input
                    value={item.startDate}
                    onChange={(e) =>
                      updateExperience(index, { startDate: e.target.value })
                    }
                    placeholder="2022"
                  />
                </label>
                <label className="field">
                  <span>Hasta</span>
                  <input
                    value={item.endDate}
                    onChange={(e) =>
                      updateExperience(index, { endDate: e.target.value })
                    }
                    placeholder="Actual"
                  />
                </label>
                <label className="field full">
                  <span>Descripción</span>
                  <textarea
                    rows={3}
                    value={item.description}
                    onChange={(e) =>
                      updateExperience(index, { description: e.target.value })
                    }
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="form-panel">
        <div className="panel-head">
          <div>
            <h2>Educación</h2>
            <p className="section-hint">Formación académica o certificaciones relevantes.</p>
          </div>
          <button
            type="button"
            className="btn ghost"
            onClick={() =>
              updateField("education", [...form.education, emptyEducation()])
            }
          >
            Añadir
          </button>
        </div>
        <div className="stack">
          {form.education.map((item, index) => (
            <div className="entry-block" key={index}>
              <div className="entry-top">
                <span className="entry-label">Estudio {index + 1}</span>
                {form.education.length > 1 ? (
                  <button
                    type="button"
                    className="btn text"
                    onClick={() =>
                      updateField(
                        "education",
                        form.education.filter((_, i) => i !== index),
                      )
                    }
                  >
                    Quitar
                  </button>
                ) : null}
              </div>
              <div className="field-grid">
                <label className="field">
                  <span>Institución</span>
                  <input
                    value={item.school}
                    onChange={(e) =>
                      updateEducation(index, { school: e.target.value })
                    }
                  />
                </label>
                <label className="field">
                  <span>Título</span>
                  <input
                    value={item.degree}
                    onChange={(e) =>
                      updateEducation(index, { degree: e.target.value })
                    }
                  />
                </label>
                <label className="field full">
                  <span>Campo / carrera</span>
                  <input
                    value={item.field}
                    onChange={(e) =>
                      updateEducation(index, { field: e.target.value })
                    }
                  />
                </label>
                <label className="field">
                  <span>Desde</span>
                  <input
                    value={item.startDate}
                    onChange={(e) =>
                      updateEducation(index, { startDate: e.target.value })
                    }
                  />
                </label>
                <label className="field">
                  <span>Hasta</span>
                  <input
                    value={item.endDate}
                    onChange={(e) =>
                      updateEducation(index, { endDate: e.target.value })
                    }
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="form-panel">
        <h2>Habilidades</h2>
        <p className="section-hint">Sepáralas con comas.</p>
        <label className="field full">
          <span>Lista de skills</span>
          <input
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="TypeScript, Figma, Postgres"
          />
        </label>
      </section>

      <section className="form-panel">
        <h2>Referencias</h2>
        <p className="section-hint">
          Opcional. Actívalas solo si quieres mostrarlas en el PDF.
        </p>
        <label className="check-field">
          <input
            type="checkbox"
            checked={form.includeReferences}
            onChange={(e) => setIncludeReferences(e.target.checked)}
          />
          <span>Incluir referencias</span>
        </label>

        {form.includeReferences ? (
          <>
            <div className="panel-head refs-head">
              <p className="section-hint">
                Nombre, relación o puesto, empresa (opcional), teléfono y correo.
              </p>
              <button
                type="button"
                className="btn ghost"
                onClick={() =>
                  updateField("references", [
                    ...form.references,
                    emptyReference(),
                  ])
                }
              >
                Añadir
              </button>
            </div>
            <div className="stack">
              {form.references.map((item, index) => (
                <div className="entry-block" key={index}>
                  <div className="entry-top">
                    <span className="entry-label">Referencia {index + 1}</span>
                    {form.references.length > 1 ? (
                      <button
                        type="button"
                        className="btn text"
                        onClick={() =>
                          updateField(
                            "references",
                            form.references.filter((_, i) => i !== index),
                          )
                        }
                      >
                        Quitar
                      </button>
                    ) : null}
                  </div>
                  <div className="field-grid">
                    <label className="field">
                      <span>Nombre</span>
                      <input
                        value={item.name}
                        onChange={(e) =>
                          updateReference(index, { name: e.target.value })
                        }
                        placeholder="Laura Campos"
                      />
                    </label>
                    <label className="field">
                      <span>Relación / puesto</span>
                      <input
                        value={item.relationship}
                        onChange={(e) =>
                          updateReference(index, {
                            relationship: e.target.value,
                          })
                        }
                        placeholder="Jefa directa"
                      />
                    </label>
                    <label className="field full">
                      <span>Empresa (opcional)</span>
                      <input
                        value={item.company}
                        onChange={(e) =>
                          updateReference(index, { company: e.target.value })
                        }
                        placeholder="Norte Digital"
                      />
                    </label>
                    <label className="field">
                      <span>Teléfono</span>
                      <input
                        value={item.phone}
                        onChange={(e) =>
                          updateReference(index, { phone: e.target.value })
                        }
                        placeholder="+52 …"
                      />
                    </label>
                    <label className="field">
                      <span>Correo</span>
                      <input
                        type="email"
                        value={item.email}
                        onChange={(e) =>
                          updateReference(index, { email: e.target.value })
                        }
                        placeholder="laura@ejemplo.com"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </section>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="form-actions">
        <button type="submit" className="btn primary" disabled={saving}>
          {saving ? "Guardando…" : initial ? "Guardar cambios" : "Crear currículum"}
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={() => router.back()}
          disabled={saving}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
