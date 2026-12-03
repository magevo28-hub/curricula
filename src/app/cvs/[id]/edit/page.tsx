import { notFound } from "next/navigation";
import { CvForm } from "@/components/CvForm";
import { SignedOut } from "@/components/SignedOut";
import { getCv } from "@/lib/cvs";
import { getPageViewer } from "@/lib/viewer";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditCvPage({ params }: Props) {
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
          <h1>Editar currículum</h1>
          <p className="lede">Actualiza los datos de {cv.fullName}.</p>
        </div>
      </div>
      <CvForm initial={cv} />
    </main>
  );
}
