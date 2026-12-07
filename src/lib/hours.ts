import type { DayHours, DayIndex, Lang, WeeklyHours } from "@/types";

export const DAY_NAMES = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
] as const;

const DAY_NAMES_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const SHORT = {
  es: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
} as const;

/** Nombre del día en el idioma pedido */
export const dayName = (d: DayIndex, lang: Lang = "es") => (lang === "en" ? DAY_NAMES_EN[d] : DAY_NAMES[d]);

const L = {
  es: { closed: "Cerrado", open: "Abierto", closes: "Cierra", soon: "Cierra pronto", opensToday: "Abre hoy", opensTomorrow: "Abre mañana", opensOn: (d: string) => `Abre el ${d.toLowerCase()}` },
  en: { closed: "Closed", open: "Open", closes: "Closes", soon: "Closing soon", opensToday: "Opens today", opensTomorrow: "Opens tomorrow", opensOn: (d: string) => `Opens ${d}` },
};

/** Orden de visualización: Lunes → Domingo */
export const DISPLAY_ORDER: DayIndex[] = [1, 2, 3, 4, 5, 6, 0];

const WEEKDAY_MAP: Record<string, DayIndex> = {
  Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6,
};

const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

const crossesMidnight = (h: DayHours) => toMinutes(h.close) <= toMinutes(h.open);

/** "23:30" → "11:30 P.M." */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "P.M." : "A.M.";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m.toString().padStart(2, "0")} ${suffix}`;
}

export function formatRange(h: DayHours | null, lang: Lang = "es"): string {
  return h ? `${formatTime(h.open)} – ${formatTime(h.close)}` : L[lang].closed;
}

/** Hora actual en la zona horaria del restaurante (independiente del visitante). */
export function getNowInTimezone(timezone: string, date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "0";
  return {
    day: WEEKDAY_MAP[get("weekday")] ?? 0,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export type OpenStatus = {
  isOpen: boolean;
  closingSoon: boolean;
  label: string;
};

/** Calcula si está abierto, considerando horarios que cruzan la medianoche. */
export function getOpenStatus(
  hours: WeeklyHours,
  now: { day: DayIndex; minutes: number },
  lang: Lang = "es",
): OpenStatus {
  const { day, minutes } = now;
  const t = L[lang];
  const yesterday = ((day + 6) % 7) as DayIndex;
  const prev = hours[yesterday];
  const today = hours[day];

  const openResult = (closeTime: string, minutesLeft: number): OpenStatus => ({
    isOpen: true,
    closingSoon: minutesLeft <= 45,
    label:
      minutesLeft <= 45
        ? `${t.soon} · ${formatTime(closeTime)}`
        : `${t.open} · ${t.closes} ${formatTime(closeTime)}`,
  });

  // 1) Turno de ayer que se extiende después de medianoche (ej. Vie 12PM → Sáb 1AM)
  if (prev && crossesMidnight(prev) && minutes < toMinutes(prev.close)) {
    return openResult(prev.close, toMinutes(prev.close) - minutes);
  }

  // 2) Turno de hoy
  if (today) {
    const open = toMinutes(today.open);
    const close = toMinutes(today.close);
    if (crossesMidnight(today)) {
      if (minutes >= open) return openResult(today.close, 24 * 60 - minutes + close);
    } else if (minutes >= open && minutes < close) {
      return openResult(today.close, close - minutes);
    }
    if (minutes < open) {
      return { isOpen: false, closingSoon: false, label: `${t.closed} · ${t.opensToday} ${formatTime(today.open)}` };
    }
  }

  // 3) Próximo día con horario
  for (let i = 1; i <= 7; i++) {
    const next = ((day + i) % 7) as DayIndex;
    const h = hours[next];
    if (h) {
      const when = i === 1 ? t.opensTomorrow : t.opensOn(dayName(next, lang));
      return { isOpen: false, closingSoon: false, label: `${t.closed} · ${when} ${formatTime(h.open)}` };
    }
  }

  return { isOpen: false, closingSoon: false, label: t.closed };
}

/** Agrupa días consecutivos con el mismo horario para resúmenes compactos (footer). */
export function summarizeHours(hours: WeeklyHours, lang: Lang = "es"): { days: string; range: string; closed: boolean }[] {
  const short = SHORT[lang];
  const groups: { days: DayIndex[]; range: string }[] = [];

  for (const d of DISPLAY_ORDER) {
    const range = formatRange(hours[d], lang);
    const last = groups[groups.length - 1];
    if (last && last.range === range) last.days.push(d);
    else groups.push({ days: [d], range });
  }

  return groups.map((g) => ({
    days:
      g.days.length > 2
        ? `${short[g.days[0]]}–${short[g.days[g.days.length - 1]]}`
        : g.days.map((d) => short[d]).join(", "),
    range: g.range,
    closed: g.range === L[lang].closed,
  }));
}
