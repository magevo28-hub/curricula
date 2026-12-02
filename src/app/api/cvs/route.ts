import { NextResponse } from "next/server";
import { createCv, listCvs } from "@/lib/cvs";
import { normalizeCvInput } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? undefined;
    const cvs = await listCvs(q);
    return NextResponse.json(cvs);
  } catch (error) {
    console.error("GET /api/cvs", error);
    return NextResponse.json(
      { error: "No se pudieron listar los currículums" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = normalizeCvInput(body);
    const cv = await createCv(input);
    return NextResponse.json(cv, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "No se pudo crear el currículum";
    const status = message.includes("obligatorio") ? 400 : 500;
    if (status === 500) console.error("POST /api/cvs", error);
    return NextResponse.json({ error: message }, { status });
  }
}
