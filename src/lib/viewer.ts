import { headers } from "next/headers";
import { getIdentity, type VerifiedIdentity } from "../../cursor/identity";
import { ownerKey } from "@/lib/auth";

export type PageViewer =
  | { ok: true; identity: VerifiedIdentity; ownerId: string }
  | { ok: false; reason: string };

export async function getPageViewer(): Promise<PageViewer> {
  const identity = await getIdentity(await headers());
  if (!identity.verified) {
    return { ok: false, reason: identity.reason };
  }
  return {
    ok: true,
    identity,
    ownerId: ownerKey(identity),
  };
}
