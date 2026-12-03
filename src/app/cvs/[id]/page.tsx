import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/DeleteButton";
import { SignedOut } from "@/components/SignedOut";
import { getCv } from "@/lib/cvs";
import { getPageViewer } from "@/lib/viewer";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function CvDetailPage({ params }: Props) {
  const viewer = await getPageViewer();
  if (!viewer.ok) {
    return <SignedOut reason={viewer.reason} />;
  }

  const { id } = await params;
  const cv = await getCv(viewer.ownerId, id);
  if (!cv) notFound();

  return (
    <main>
      <div className="page-head">
        <div>
          <h1>{cv.fullName}</h1>
          <p className="lede">{cv.headline || "Currículum guardado"}</p>
        </div>
        <div className="actions">
          <a className="btn primary" href={`/api/cvs/${cv.id}/pdf`}>
            Descargar PDF
          </a>
          <Link className="btn ghost" href={`/cvs/${cv.id}/edit`}>
            Editar
          </Link>
          <DeleteButton id={cv.id} name={cv.fullName} />
        </div>
      </div>

      <div className="detail-grid">
        <section className="detail-card">
          <h2>Perfil</h2>
          <p className="contact-line">
            {[cv.email, cv.phone, cv.location].filter(Boolean).join(" · ") ||
              "Sin datos de contacto"}
          </p>
          <p>{cv.summary || "Sin resumen todavía."}</p>
        </section>

        <section className="detail-card">
          <h2>Experiencia</h2>
          {cv.experience.filter((e) => e.company || e.role).length === 0 ? (
            <p>Sin experiencia registrada.</p>
          ) : (
            cv.experience
              .filter((e) => e.company || e.role)
              .map((item, index) => (
                <div className="item-block" key={index}>
                  <h3>
                    {item.role || "Rol"}
                    {item.company ? ` · ${item.company}` : ""}
                  </h3>
                  <p className="dates">
                    {[item.startDate, item.endDate].filter(Boolean).join(" – ")}
                  </p>
                  {item.description ? <p>{item.description}</p> : null}
                </div>
              ))
          )}
        </section>

        <section className="detail-card">
          <h2>Educación</h2>
          {cv.education.filter((e) => e.school || e.degree).length === 0 ? (
            <p>Sin educación registrada.</p>
          ) : (
            cv.education
              .filter((e) => e.school || e.degree)
              .map((item, index) => (
                <div className="item-block" key={index}>
                  <h3>
                    {item.degree || "Estudios"}
                    {item.field ? ` en ${item.field}` : ""}
                  </h3>
                  <p className="dates">
                    {[item.school, item.startDate, item.endDate]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              ))
          )}
        </section>

        <section className="detail-card">
          <h2>Habilidades</h2>
          {cv.skills.length === 0 ? (
            <p>Sin skills todavía.</p>
          ) : (
            <ul className="skill-list">
              {cv.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
