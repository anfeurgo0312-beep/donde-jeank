"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Mail, Phone, User } from "lucide-react";
import { socials } from "@/data/restaurant";
import { cn } from "@/lib/utils";

type Status = "idle" | "loading" | "success" | "error";
type Fields = { name: string; email: string; phone: string };
type Errors = Partial<Record<keyof Fields, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Formatea mientras se escribe: 5512211788 → (551) 221-1788 */
function formatPhone(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 11);
  const n = d.length === 11 && d.startsWith("1") ? d.slice(1) : d.slice(0, 10);
  if (n.length < 4) return n;
  if (n.length < 7) return `(${n.slice(0, 3)}) ${n.slice(3)}`;
  return `(${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}`;
}

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Escribe tu nombre.";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Escribe un email válido.";
  if (f.phone.replace(/\D/g, "").length < 10) e.phone = "Escribe un teléfono de 10 dígitos.";
  return e;
}

export default function LoyaltyForm() {
  const [fields, setFields] = useState<Fields>({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");

  const update = (key: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = key === "phone" ? formatPhone(e.target.value) : e.target.value;
    setFields((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((err) => ({ ...err, [key]: undefined }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate(fields);
    setErrors(v);
    if (Object.keys(v).length) return;

    setStatus("loading");
    setServerError("");
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Error");
      setStatus("success");
    } catch (err) {
      setServerError(err instanceof Error && err.message !== "Error" ? err.message : "No pudimos registrarte. Intenta de nuevo.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-8 text-center" role="status" aria-live="polite">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-emerald-500/15">
          <CheckCircle2 className="h-10 w-10 text-emerald-400" aria-hidden="true" />
        </span>
        <h3 className="mt-6 font-display text-4xl uppercase tracking-wide">¡Bienvenido al barrio, {fields.name.split(" ")[0]}!</h3>
        <p className="mt-3 max-w-sm text-brand-muted">
          Ya eres parte del Club Jeank. Pronto recibirás tu regalo de bienvenida en <strong className="text-white">{fields.email}</strong>.
        </p>
        <a href={socials.instagram.url} target="_blank" rel="noopener noreferrer" className="mt-6 text-sm font-bold uppercase tracking-wider text-brand-orange hover:underline">
          Síguenos en Instagram {socials.instagram.handle}
        </a>
      </div>
    );
  }

  const inputs: { key: keyof Fields; label: string; type: string; icon: typeof User; placeholder: string; autoComplete: string; inputMode?: "email" | "tel" }[] = [
    { key: "name", label: "Nombre", type: "text", icon: User, placeholder: "Tu nombre", autoComplete: "name" },
    { key: "email", label: "Email", type: "email", icon: Mail, placeholder: "tu@email.com", autoComplete: "email", inputMode: "email" },
    { key: "phone", label: "Teléfono", type: "tel", icon: Phone, placeholder: "(407) 555-0123", autoComplete: "tel", inputMode: "tel" },
  ];

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col justify-center gap-4 rounded-3xl border border-white/10 bg-brand-surface p-6 sm:p-8">
      {inputs.map(({ key, label, type, icon: Icon, placeholder, autoComplete, inputMode }) => (
        <div key={key}>
          <label htmlFor={`club-${key}`} className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-brand-muted">
            {label}
          </label>
          <div className="relative">
            <Icon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/30" aria-hidden="true" />
            <input
              id={`club-${key}`}
              name={key}
              type={type}
              inputMode={inputMode}
              autoComplete={autoComplete}
              placeholder={placeholder}
              value={fields[key]}
              onChange={update(key)}
              aria-invalid={!!errors[key]}
              aria-describedby={errors[key] ? `club-${key}-error` : undefined}
              className={cn(
                "h-14 w-full rounded-xl border bg-brand-black pl-12 pr-4 text-base text-white placeholder:text-white/30 transition-colors focus:outline-none",
                errors[key] ? "border-brand-red" : "border-white/10 focus:border-brand-orange",
              )}
            />
          </div>
          {errors[key] && (
            <p id={`club-${key}-error`} className="mt-1.5 text-sm text-red-400">
              {errors[key]}
            </p>
          )}
        </div>
      ))}

      {status === "error" && (
        <p className="rounded-lg bg-brand-red/10 px-4 py-3 text-sm text-red-300" role="alert">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="mt-2 inline-flex h-14 items-center justify-center gap-2 rounded-full bg-brand-orange font-bold uppercase tracking-wide text-black transition-all hover:bg-brand-orange-dark active:scale-[0.98] disabled:opacity-60"
      >
        {status === "loading" ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Registrando…
          </>
        ) : (
          "Quiero unirme gratis"
        )}
      </button>
      <p className="text-center text-xs text-white/40">
        Al registrarte aceptas recibir promociones de Donde Jeank. Puedes darte de baja cuando quieras.
      </p>
    </form>
  );
}
