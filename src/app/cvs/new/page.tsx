import { CvForm } from "@/components/CvForm";

export default function NewCvPage() {
  return (
    <main>
      <div className="page-head">
        <div>
          <h1>Nuevo currículum</h1>
          <p className="lede">
            Completa las secciones y guarda. Luego podrás editarlo o bajar el PDF.
          </p>
        </div>
      </div>
      <CvForm />
    </main>
  );
}
