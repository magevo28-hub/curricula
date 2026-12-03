import { createCv, listCvs } from "@/lib/cvs";
import {
  checkMutateLimit,
  jsonPrivate,
  ownerKey,
  requireViewer,
} from "@/lib/auth";
import { normalizeCvInput } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;

  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") ?? undefined;
    const cvs = await listCvs(ownerKey(identity), q);
    return jsonPrivate(cvs);
  } catch (error) {
    console.error("GET /api/cvs", error);
    return jsonPrivate(
      { error: "No se pudieron listar los currículums" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;

  const ownerId = ownerKey(identity);
  const limited = checkMutateLimit(ownerId);
  if (limited) return limited;

  try {
    const body = await request.json();
    const input = normalizeCvInput(body);
    const cv = await createCv(ownerId, input);
    return jsonPrivate(cv, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "No se pudo crear el currículum";
    const status =
      message.includes("obligatorio") ||
      message.includes("foto") ||
      message.includes("Foto")
        ? 400
        : 500;
    if (status === 500) console.error("POST /api/cvs", error);
    return jsonPrivate({ error: message }, { status });
  }
}
