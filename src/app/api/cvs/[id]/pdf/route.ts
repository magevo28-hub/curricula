import { NextResponse } from "next/server";
import { getCv } from "@/lib/cvs";
import { pdfFilename, renderCvPdf } from "@/lib/pdf";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const cv = await getCv(id);
    if (!cv) {
      return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    }
    const buffer = await renderCvPdf(cv);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${pdfFilename(cv)}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/cvs/[id]/pdf", error);
    return NextResponse.json(
      { error: "No se pudo generar el PDF" },
      { status: 500 },
    );
  }
}
