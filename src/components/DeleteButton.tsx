"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  id: string;
  name: string;
};

export function DeleteButton({ id, name }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (!window.confirm(`¿Eliminar el currículum de ${name}?`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/cvs/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "No se pudo eliminar");
      }
      router.push("/");
      router.refresh();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Error");
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className="btn danger"
      onClick={onDelete}
      disabled={busy}
    >
      {busy ? "Eliminando…" : "Eliminar"}
    </button>
  );
}
