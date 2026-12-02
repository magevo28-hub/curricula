"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

type Props = {
  initialQuery?: string;
};

export function SearchBox({ initialQuery = "" }: Props) {
  const router = useRouter();
  const [value, setValue] = useState(initialQuery);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setValue(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const next = value.trim();
      const current = initialQuery.trim();
      if (next === current) return;
      startTransition(() => {
        router.push(next ? `/?q=${encodeURIComponent(next)}` : "/");
      });
    }, 280);
    return () => window.clearTimeout(handle);
  }, [value, initialQuery, router]);

  return (
    <label className={`search-box ${pending ? "is-pending" : ""}`}>
      <span className="sr-only">Buscar por nombre</span>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Buscar por nombre de persona…"
        autoComplete="off"
      />
    </label>
  );
}
