"use client";

import { useEffect, useState } from "react";
import type { DayIndex, WeeklyHours } from "@/types";
import { brand } from "@/data/restaurant";
import { getNowInTimezone, getOpenStatus, type OpenStatus } from "@/lib/hours";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/i18n/LanguageContext";

/** Hook: hora actual en Orlando, actualizada cada minuto (solo en cliente para evitar hydration mismatch). */
export function useRestaurantNow() {
  const [now, setNow] = useState<{ day: DayIndex; minutes: number } | null>(null);
  useEffect(() => {
    const tick = () => {
      const n = getNowInTimezone(brand.timezone);
      setNow({ day: n.day as DayIndex, minutes: n.minutes });
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function OpenStatusBadge({ hours }: { hours: WeeklyHours }) {
  const now = useRestaurantNow();
  const { lang } = useLanguage();
  const status: OpenStatus | null = now ? getOpenStatus(hours, now, lang) : null;

  if (!status) {
    return <span className="inline-block h-7 w-40 animate-pulse rounded-full bg-white/10" aria-hidden="true" />;
  }

  const color = status.isOpen ? (status.closingSoon ? "amber" : "green") : "red";

  return (
    <span
      role="status"
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider",
        color === "green" && "bg-emerald-500/15 text-emerald-400",
        color === "amber" && "bg-amber-500/15 text-amber-400",
        color === "red" && "bg-brand-red/15 text-red-400",
      )}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          color === "green" && "animate-pulse-dot bg-emerald-400",
          color === "amber" && "animate-pulse-dot bg-amber-400",
          color === "red" && "bg-red-400",
        )}
        aria-hidden="true"
      />
      {status.label}
    </span>
  );
}
