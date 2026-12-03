import { getCv } from "@/lib/cvs";
import { jsonPrivate, ownerKey, requireViewer } from "@/lib/auth";
import { pdfFilename, renderCvPdf } from "@/lib/pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;

  try {
    const { id } = await params;
    const cv = await getCv(ownerKey(identity), id);
    if (!cv) {
      return jsonPrivate({ error: "No encontrado" }, { status: 404 });
    }
    const buffer = await renderCvPdf(cv);
    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${pdfFilename(cv)}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/cvs/[id]/pdf", error);
    return jsonPrivate(
      { error: "No se pudo generar el PDF" },
      { status: 500 },
    );
  }
}
