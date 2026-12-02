import Link from "next/link";
import { SearchBox } from "@/components/SearchBox";
import { listCvs } from "@/lib/cvs";

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function HomePage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const cvs = await listCvs(q);

  return (
    <main>
      <section className="hero">
        <h1>Currículums claros, listos para enviar.</h1>
        <p>
          Escribe el perfil, guárdalo, encuéntralo por nombre y descarga el PDF
          cuando lo necesites.
        </p>
        <div className="hero-actions">
          <Link href="/cvs/new" className="btn primary">
            Crear currículum
          </Link>
          <span className="brand-sub">v1 · formulario + base de datos + PDF</span>
        </div>
      </section>

      <div className="toolbar">
        <SearchBox initialQuery={q} />
        <Link href="/cvs/new" className="btn ghost">
          Añadir
        </Link>
      </div>

      {cvs.length === 0 ? (
        <div className="empty-state">
          <h2>{q ? "Sin coincidencias" : "Aún no hay currículums"}</h2>
          <p>
            {q
              ? `No encontramos a nadie con “${q}”. Prueba otro nombre o crea uno nuevo.`
              : "Empieza con el primero: datos personales, experiencia, educación y skills."}
          </p>
          <Link href="/cvs/new" className="btn primary">
            Crear el primero
          </Link>
        </div>
      ) : (
        <div className="cv-list">
          {cvs.map((cv) => (
            <Link key={cv.id} href={`/cvs/${cv.id}`} className="cv-row">
              <div>
                <h2>{cv.fullName}</h2>
                <p>{cv.headline || "Sin titular profesional"}</p>
                <p className="meta">
                  {[cv.location, cv.email].filter(Boolean).join(" · ") ||
                    "Sin datos de contacto"}
                </p>
              </div>
              <span className="btn ghost">Abrir</span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
