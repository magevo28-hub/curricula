import { NextResponse } from "next/server";
import { deleteCv, getCv, updateCv } from "@/lib/cvs";
import { normalizeCvInput } from "@/lib/types";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const cv = await getCv(id);
    if (!cv) {
      return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    }
    return NextResponse.json(cv);
  } catch (error) {
    console.error("GET /api/cvs/[id]", error);
    return NextResponse.json(
      { error: "No se pudo cargar el currículum" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const input = normalizeCvInput(body);
    const cv = await updateCv(id, input);
    if (!cv) {
      return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    }
    return NextResponse.json(cv);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "No se pudo actualizar el currículum";
    const status = message.includes("obligatorio") ? 400 : 500;
    if (status === 500) console.error("PUT /api/cvs/[id]", error);
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const ok = await deleteCv(id);
    if (!ok) {
      return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/cvs/[id]", error);
    return NextResponse.json(
      { error: "No se pudo eliminar el currículum" },
      { status: 500 },
    );
  }
}
