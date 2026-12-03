import {
  requireIdentity,
  type IdentityRequest,
  type VerifiedIdentity,
} from "../../cursor/identity";

const PRIVATE_NO_STORE = {
  "cache-control": "private, no-store",
} as const;

const mutateBuckets = new Map<string, { count: number; resetAt: number }>();

/** Stable per-viewer data key; preview and production stay separate. */
export function ownerKey(identity: VerifiedIdentity): string {
  return `${identity.stage}:${identity.sub}`;
}

export async function requireViewer(
  request: IdentityRequest,
): Promise<VerifiedIdentity | Response> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) {
    return withPrivateCache(identity);
  }
  return identity;
}

export function withPrivateCache(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("cache-control", PRIVATE_NO_STORE["cache-control"]);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function jsonPrivate(
  data: unknown,
  init: { status?: number } = {},
): Response {
  return Response.json(data, {
    status: init.status ?? 200,
    headers: PRIVATE_NO_STORE,
  });
}

/** Simple per-owner mutate limit to blunt abuse (in-process). */
export function checkMutateLimit(ownerId: string): Response | null {
  const now = Date.now();
  const windowMs = 60_000;
  const max = 60;
  let bucket = mutateBuckets.get(ownerId);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    mutateBuckets.set(ownerId, bucket);
  }
  bucket.count += 1;
  if (bucket.count > max) {
    return jsonPrivate(
      { error: "Demasiadas solicitudes. Intenta de nuevo en un minuto." },
      { status: 429 },
    );
  }
  return null;
}
