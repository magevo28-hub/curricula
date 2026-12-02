import Link from "next/link";

export default function NotFound() {
  return (
    <main className="empty-state">
      <h2>No encontramos ese currículum</h2>
      <p>Puede haberse eliminado o el enlace es incorrecto.</p>
      <Link href="/" className="btn primary">
        Volver al listado
      </Link>
    </main>
  );
}
