import { CvForm } from "@/components/CvForm";
import { SignedOut } from "@/components/SignedOut";
import { getPageViewer } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export default async function NewCvPage() {
  const viewer = await getPageViewer();
  if (!viewer.ok) {
    return <SignedOut reason={viewer.reason} />;
  }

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
