import { NextResponse } from "next/server";

/**
 * POST /api/loyalty — Registro al Club Jeank
 * ------------------------------------------------------------
 * Fase 1: valida y responde OK (los datos se registran en el log del servidor).
 * TODO: conectar con tu CRM / email marketing (Mailchimp, Klaviyo, Google Sheets,
 * Supabase, etc.). En Fase 2 este mismo cliente puede vincularse a Stripe Customer.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const phone = String(body?.phone ?? "").replace(/[^\d+]/g, "");

    if (name.length < 2) {
      return NextResponse.json({ ok: false, error: "Escribe tu nombre." }, { status: 400 });
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ ok: false, error: "El email no es válido." }, { status: 400 });
    }
    if (phone.replace(/\D/g, "").length < 10) {
      return NextResponse.json({ ok: false, error: "El teléfono debe tener al menos 10 dígitos." }, { status: 400 });
    }

    // TODO: guardar en tu proveedor real
    console.info("[Club Jeank] Nuevo miembro:", { name, email, phone, at: new Date().toISOString() });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Solicitud inválida." }, { status: 400 });
  }
}
