"use client";

import { useEffect, useState } from "react";

/** A date in the reader's own time zone, which only their browser knows. */
export function When({ at, time = false }: { at: Date | null; time?: boolean }) {
  const [text, setText] = useState("");
  const iso = at?.toISOString();
  useEffect(() => {
    if (iso) setText(new Date(iso).toLocaleString(undefined, { dateStyle: "medium", ...(time ? { timeStyle: "short" } : {}) }));
  }, [iso, time]);
  return iso ? <time dateTime={iso}>{text || iso.slice(0, 10)}</time> : <>Never</>;
}
