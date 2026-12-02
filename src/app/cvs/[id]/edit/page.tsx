import { notFound } from "next/navigation";
import { CvForm } from "@/components/CvForm";
import { getCv } from "@/lib/cvs";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditCvPage({ params }: Props) {
  const { id } = await params;
  const cv = await getCv(id);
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
