import { deleteCv, getCv, updateCv } from "@/lib/cvs";
import {
  checkMutateLimit,
  jsonPrivate,
  ownerKey,
  requireViewer,
} from "@/lib/auth";
import { normalizeCvInput } from "@/lib/types";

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
    return jsonPrivate(cv);
  } catch (error) {
    console.error("GET /api/cvs/[id]", error);
    return jsonPrivate(
      { error: "No se pudo cargar el currículum" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, { params }: Params) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;

  const ownerId = ownerKey(identity);
  const limited = checkMutateLimit(ownerId);
  if (limited) return limited;

  try {
    const { id } = await params;
    const body = await request.json();
    const input = normalizeCvInput(body);
    const cv = await updateCv(ownerId, id, input);
    if (!cv) {
      return jsonPrivate({ error: "No encontrado" }, { status: 404 });
    }
    return jsonPrivate(cv);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "No se pudo actualizar el currículum";
    const status =
      message.includes("obligatorio") ||
      message.includes("foto") ||
      message.includes("Foto")
        ? 400
        : 500;
    if (status === 500) console.error("PUT /api/cvs/[id]", error);
    return jsonPrivate({ error: message }, { status });
  }
}

export async function DELETE(request: Request, { params }: Params) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;

  const ownerId = ownerKey(identity);
  const limited = checkMutateLimit(ownerId);
  if (limited) return limited;

  try {
    const { id } = await params;
    const ok = await deleteCv(ownerId, id);
    if (!ok) {
      return jsonPrivate({ error: "No encontrado" }, { status: 404 });
    }
    return jsonPrivate({ ok: true });
  } catch (error) {
    console.error("DELETE /api/cvs/[id]", error);
    return jsonPrivate(
      { error: "No se pudo eliminar el currículum" },
      { status: 500 },
    );
  }
}
