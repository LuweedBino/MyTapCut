"use client";

import { useState, type PointerEvent } from "react";

export type DayPoint = { day: string; n: number };

const nice = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** One number per day as bars, with the total (or the daily `average`) on top. Point at, tap or arrow through the bars to read a day. */
export function DayChart({ title, average, points }: { title: string; average?: boolean; points: DayPoint[] }) {
  const [at, setAt] = useState<number | null>(null);
  const max = Math.max(1, ...points.map((p) => p.n));
  const total = points.reduce((n, p) => n + p.n, 0);
  const sum = average ? Math.round((total / points.length) * 10) / 10 : total;
  const picked = at === null ? null : points[at];

  function point(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(points.length - 1, Math.floor(((e.clientX - box.left) / box.width) * points.length))));
  }

  return (
    <section className="card min-w-0">
      <h2 className="text-base font-black">{title}</h2>
      <p className="mt-1 flex items-baseline gap-2" aria-live="polite">
        <b className="text-2xl font-black tabular-nums">{(picked ? picked.n : sum).toLocaleString("en-US")}</b>
        <span className="text-sm font-semibold text-neutral-500">{picked ? nice(picked.day) : `${average ? "a day on average, " : "in "}${points.length} days`}</span>
      </p>
      <div
        role="group"
        tabIndex={0}
        aria-label={`${title}, day by day. Use the left and right arrow keys.`}
        className="mt-3 flex h-28 touch-pan-y touch-pinch-zoom items-end border-b border-neutral-300"
        onPointerDown={point}
        onPointerMove={point}
        onPointerLeave={(e) => e.pointerType === "mouse" && setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
          if (!step) return;
          e.preventDefault();
          setAt((i) => Math.max(0, Math.min(points.length - 1, (i ?? points.length) + step)));
        }}
      >
        {points.map((p, i) => (
          <span key={p.day} className="flex h-full min-w-0 flex-1 items-end justify-center px-px">
            <span
              className="w-full max-w-6 rounded-t-[4px] bg-(--pt)"
              style={{ height: p.n ? `max(3px, ${(p.n / max) * 100}%)` : 0, opacity: at === null || at === i ? 1 : 0.45 }}
            />
          </span>
        ))}
      </div>
      <p className="mt-1 flex justify-between text-xs font-semibold text-neutral-500">
        <span>{nice(points[0].day)}</span>
        <span>{nice(points[points.length - 1].day)}</span>
      </p>
    </section>
  );
}
