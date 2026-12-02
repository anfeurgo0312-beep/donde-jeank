"use client";

import type { WeeklyHours } from "@/types";
import { DAY_NAMES, DISPLAY_ORDER, formatRange } from "@/lib/hours";
import { cn } from "@/lib/utils";
import { useRestaurantNow } from "./OpenStatusBadge";

/** Tabla de horarios con el día actual resaltado. */
export default function HoursTable({ hours }: { hours: WeeklyHours }) {
  const now = useRestaurantNow();

  return (
    <dl className="divide-y divide-white/5 text-sm">
      {DISPLAY_ORDER.map((d) => {
        const isToday = now?.day === d;
        const closed = hours[d] === null;
        return (
          <div
            key={d}
            className={cn(
              "flex items-center justify-between gap-4 px-3 py-2",
              isToday && "rounded-lg bg-brand-orange/10",
            )}
          >
            <dt className={cn("font-semibold", isToday ? "text-brand-orange" : "text-white")}>
              {DAY_NAMES[d]}
              {isToday && <span className="ml-2 text-[10px] uppercase tracking-widest">Hoy</span>}
            </dt>
            <dd className={cn("tabular-nums", closed ? "text-red-400" : "text-brand-muted")}>{formatRange(hours[d])}</dd>
          </div>
        );
      })}
    </dl>
  );
}
