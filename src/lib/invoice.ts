/* ============================================================
 * Correo tipo factura / comanda (solo servidor).
 * HTML con tablas y estilos en línea para que se vea bien en
 * Gmail, Outlook y Apple Mail (los correos no soportan Tailwind).
 * ============================================================ */

import type { OrderSummary } from "@/types";
import { brand, contact } from "@/data/restaurant";
import { fullAddress } from "@/lib/utils";
import { formatOrderDate, modeLabel, shippingDetail, usd } from "@/lib/order";
import { shippingAddressLine, streetLine } from "@/lib/shipping";
import { tx } from "@/lib/i18n";

/** Escapa texto del cliente para que no pueda inyectar HTML en el correo. */
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const ORANGE = "#FF5500"; // naranja de marca (mismo que tailwind brand.orange)
const BLACK = "#0A0A0A";
const MUTED = "#6B7280";
const BORDER = "#E5E7EB";

export function buildInvoiceSubject(o: OrderSummary) {
  const where =
    o.mode === "pickup" ? `Pickup ${tx(o.location?.name, "es")}`.trim() : o.mode === "shipping" ? `Envío a ${o.customer.state}` : "Delivery";
  return `${o.payment ? "✅ PAGADO · " : ""}🧾 Pedido ${o.orderNumber} · ${where} · ${usd(o.totals.total)} · ${o.customer.name}`;
}

export function buildInvoiceHtml(o: OrderSummary) {
  const rows = o.lines
    .map((l) => {
      const details = [
        l.optionLabels.length ? `<div style="font-size:13px;color:${MUTED};margin-top:4px;">↳ ${esc(l.optionLabels.join(", "))}</div>` : "",
        l.notes ? `<div style="font-size:13px;color:#B45309;margin-top:4px;"><strong>Nota:</strong> ${esc(l.notes)}</div>` : "",
      ].join("");
      return `
        <tr>
          <td style="padding:12px 8px;border-bottom:1px solid ${BORDER};text-align:center;font-weight:700;font-size:16px;vertical-align:top;">${l.quantity}</td>
          <td style="padding:12px 8px;border-bottom:1px solid ${BORDER};vertical-align:top;">
            <div style="font-weight:700;font-size:15px;color:${BLACK};">${esc(l.name)}</div>${details}
          </td>
          <td style="padding:12px 8px;border-bottom:1px solid ${BORDER};text-align:right;white-space:nowrap;vertical-align:top;color:${MUTED};">${usd(l.unitPrice)}</td>
          <td style="padding:12px 8px;border-bottom:1px solid ${BORDER};text-align:right;white-space:nowrap;vertical-align:top;font-weight:700;">${usd(l.lineTotal)}</td>
        </tr>`;
    })
    .join("");

  const totalRow = (label: string, value: string, strong = false) => `
    <tr>
      <td style="padding:6px 8px;text-align:right;color:${strong ? BLACK : MUTED};font-size:${strong ? "18px" : "14px"};font-weight:${strong ? 800 : 400};">${label}</td>
      <td style="padding:6px 8px;text-align:right;white-space:nowrap;color:${strong ? ORANGE : BLACK};font-size:${strong ? "20px" : "14px"};font-weight:${strong ? 800 : 600};width:120px;">${value}</td>
    </tr>`;

  const info = (label: string, value: string) =>
    value
      ? `<tr><td style="padding:4px 0;color:${MUTED};font-size:13px;width:110px;vertical-align:top;">${label}</td><td style="padding:4px 0;font-size:14px;color:${BLACK};font-weight:600;">${value}</td></tr>`
      : "";

  const apt = (o.customer.apt ?? "").trim();

  /* Bloque "Copiar a Pirate Ship": un dato por fila, en el mismo orden que el
     formulario de Pirate Ship (Address → Apt / Unit / Suite → City → State → Zipcode). */
  const copyRow = (label: string, value: string) =>
    `<tr><td style="padding:3px 0;color:${MUTED};font-size:12px;width:130px;vertical-align:top;">${label}</td><td style="padding:3px 0;font-size:14px;color:${BLACK};font-family:Menlo,Consolas,monospace;">${value ? esc(value) : `<span style="color:${MUTED};">—</span>`}</td></tr>`;
  const pirateShipBlock =
    o.mode === "shipping"
      ? `
        <tr><td style="padding:0 28px 12px;">
          <table role="presentation" width="100%" style="background:#FFF7ED;border:1px dashed ${ORANGE};border-radius:12px;padding:12px 16px;">
            <tr><td colspan="2" style="padding:0 0 6px;font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#C2410C;">📋 Copiar a Pirate Ship</td></tr>
            ${copyRow("Name", o.customer.name)}
            ${copyRow("Address", o.customer.address)}
            ${copyRow("Apt / Unit / Suite", apt)}
            ${copyRow("City", o.customer.city)}
            ${copyRow("State", o.customer.state)}
            ${copyRow("Zipcode", o.customer.zip)}
            ${copyRow("Phone", o.customer.phone)}
            ${copyRow("Email", o.customer.email)}
          </table>
        </td></tr>`
      : "";

  const phoneDigits = o.customer.phone.replace(/\D/g, "");
  const waCustomer = phoneDigits.length === 10 ? `1${phoneDigits}` : phoneDigits;

  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pedido ${o.orderNumber}</title></head>
<body style="margin:0;padding:0;background:#F3F4F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F4F6;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#FFFFFF;border-radius:16px;overflow:hidden;">

        <!-- Encabezado -->
        <tr><td style="background:${BLACK};padding:24px 28px;">
          <table role="presentation" width="100%"><tr>
            <td>
              <div style="font-size:24px;font-weight:900;letter-spacing:1px;color:#FFFFFF;">DONDE <span style="color:${ORANGE};">JEANK</span></div>
              <div style="font-size:11px;letter-spacing:3px;color:#A1A1AA;text-transform:uppercase;margin-top:2px;">Fast Food · Since ${brand.since}</div>
            </td>
            <td align="right">
              <div style="font-size:11px;letter-spacing:2px;color:#A1A1AA;text-transform:uppercase;">Orden</div>
              <div style="font-size:20px;font-weight:800;color:${ORANGE};font-family:Menlo,Consolas,monospace;">${o.orderNumber}</div>
            </td>
          </tr></table>
        </td></tr>
        <tr><td style="height:4px;background:linear-gradient(90deg,#FF7A33,#E64A00);background-color:${ORANGE};"></td></tr>

        <!-- Modalidad -->
        <tr><td style="padding:24px 28px 8px;">
          <div style="display:inline-block;background:${o.mode === "pickup" ? "#FFF7ED" : o.mode === "shipping" ? "#EFF6FF" : "#FEF2F2"};color:${o.mode === "pickup" ? "#C2410C" : o.mode === "shipping" ? "#1D4ED8" : "#B91C1C"};font-weight:800;font-size:13px;letter-spacing:1px;text-transform:uppercase;padding:6px 12px;border-radius:999px;">
            ${o.mode === "pickup" ? "🏪" : o.mode === "shipping" ? "📦" : "🛵"} ${modeLabel(o.mode)}${o.mode === "pickup" && o.location ? ` · ${esc(tx(o.location.name, "es"))}` : ""}
          </div>
          ${o.payment ? `<div style="display:inline-block;margin-left:6px;background:#ECFDF5;color:#047857;font-weight:800;font-size:13px;letter-spacing:1px;text-transform:uppercase;padding:6px 12px;border-radius:999px;">✅ Pagado con tarjeta · ${usd(o.payment.amount)}</div>` : ""}
          <div style="font-size:13px;color:${MUTED};margin-top:10px;">${esc(formatOrderDate(o.createdAt))} (hora de Orlando)</div>
        </td></tr>

        <!-- Cliente -->
        <tr><td style="padding:12px 28px;">
          <table role="presentation" width="100%" style="background:#F9FAFB;border:1px solid ${BORDER};border-radius:12px;padding:14px 16px;">
            ${info("Cliente", esc(o.customer.name))}
            ${info("Teléfono", `<a href="tel:${esc(o.customer.phone)}" style="color:${BLACK};">${esc(o.customer.phone)}</a> · <a href="https://wa.me/${waCustomer}" style="color:#16A34A;">WhatsApp</a>`)}
            ${info("Email", o.customer.email ? `<a href="mailto:${esc(o.customer.email)}" style="color:${BLACK};">${esc(o.customer.email)}</a>` : "")}
            ${o.mode === "delivery" ? info("Dirección", esc(streetLine(o.customer))) : ""}
            ${o.mode === "shipping" ? info("Enviar a", esc(shippingAddressLine(o.customer))) : ""}
            ${o.mode === "shipping" && o.shipping ? info("Envío", esc(shippingDetail(o))) : ""}
            ${o.mode === "pickup" && o.location ? info("Sede", esc(fullAddress(o.location))) : ""}
          </table>
        </td></tr>
        ${pirateShipBlock}

        <!-- Productos -->
        <tr><td style="padding:12px 20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <thead>
              <tr style="background:${BLACK};">
                <th style="padding:10px 8px;color:#FFFFFF;font-size:11px;letter-spacing:1px;text-transform:uppercase;width:44px;">Cant</th>
                <th style="padding:10px 8px;color:#FFFFFF;font-size:11px;letter-spacing:1px;text-transform:uppercase;text-align:left;">Producto</th>
                <th style="padding:10px 8px;color:#FFFFFF;font-size:11px;letter-spacing:1px;text-transform:uppercase;text-align:right;">Unit.</th>
                <th style="padding:10px 8px;color:#FFFFFF;font-size:11px;letter-spacing:1px;text-transform:uppercase;text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </td></tr>

        <!-- Totales -->
        <tr><td style="padding:4px 20px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${totalRow("Subtotal", usd(o.totals.subtotal))}
            ${totalRow(o.totals.taxRate > 0 ? `Impuesto estimado FL (${(o.totals.taxRate * 100).toFixed(1)}%)` : "Impuesto (no aplica fuera de FL)", usd(o.totals.tax))}
            ${o.mode === "delivery" ? totalRow("Domicilio", o.totals.deliveryFee > 0 ? usd(o.totals.deliveryFee) : "Por confirmar") : ""}
            ${o.mode === "shipping" ? totalRow(o.shipping?.freeShippingApplied ? "Envío (gratis)" : "Envío", o.totals.shippingFee > 0 ? usd(o.totals.shippingFee) : "$0.00") : ""}
            <tr><td colspan="2" style="border-top:2px solid ${BLACK};"></td></tr>
            ${totalRow("TOTAL USD", usd(o.totals.total), true)}
          </table>
        </td></tr>

        ${o.customer.notes ? `
        <tr><td style="padding:0 28px 20px;">
          <div style="background:#FFFBEB;border-left:4px solid ${ORANGE};padding:12px 16px;border-radius:8px;font-size:14px;color:${BLACK};">
            <strong>Notas del cliente:</strong><br>${esc(o.customer.notes).replace(/\n/g, "<br>")}
          </div>
        </td></tr>` : ""}

        <!-- Pie -->
        <tr><td style="background:#F9FAFB;padding:18px 28px;border-top:1px solid ${BORDER};font-size:12px;color:${MUTED};">
          ${brand.fullName} · ${contact.phoneDisplay} · Orlando, FL<br>
          ${o.payment
            ? `PAGADO EN LÍNEA con tarjeta (Stripe) · ${usd(o.payment.amount)} · Sesión ${esc(o.payment.sessionId)}.${o.mode === "delivery" && o.totals.deliveryFee === 0 ? " El costo del domicilio se cobra aparte al confirmar la zona." : ""}`
            : `${o.mode === "shipping" ? "Pago pendiente: enviar link de pago al cliente por WhatsApp y despachar al confirmar el pago." : "Pago pendiente: se cobra en persona."} Impuesto estimado; el valor final lo define el punto de venta.`}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

/** Versión en texto plano (mejora la entrega y evita filtros de spam). */
export function buildInvoiceText(o: OrderSummary) {
  const lines = [
    `PEDIDO ${o.orderNumber} — ${brand.fullName}`,
    formatOrderDate(o.createdAt),
    `${modeLabel(o.mode)}${o.mode === "pickup" && o.location ? ` · ${tx(o.location.name, "es")}` : ""}`,
    "",
    `Cliente: ${o.customer.name} · ${o.customer.phone}${o.customer.email ? ` · ${o.customer.email}` : ""}`,
    o.mode === "delivery" ? `Dirección: ${streetLine(o.customer)}` : "",
    o.mode === "shipping" ? `Enviar a: ${shippingAddressLine(o.customer)}` : "",
    ...(o.mode === "shipping"
      ? [
          "",
          "COPIAR A PIRATE SHIP",
          `Name: ${o.customer.name}`,
          `Address: ${o.customer.address}`,
          `Apt / Unit / Suite: ${(o.customer.apt ?? "").trim() || "—"}`,
          `City: ${o.customer.city}`,
          `State: ${o.customer.state}`,
          `Zipcode: ${o.customer.zip}`,
          `Phone: ${o.customer.phone}`,
          ...(o.customer.email ? [`Email: ${o.customer.email}`] : []),
        ]
      : []),
    "",
    ...o.lines.flatMap((l) => [
      `${l.quantity}x ${l.name} — ${usd(l.lineTotal)}`,
      ...(l.optionLabels.length ? [`   ${l.optionLabels.join(", ")}`] : []),
      ...(l.notes ? [`   Nota: ${l.notes}`] : []),
    ]),
    "",
    `Subtotal: ${usd(o.totals.subtotal)}`,
    `Impuesto: ${usd(o.totals.tax)}`,
    o.mode === "delivery" ? `Domicilio: ${o.totals.deliveryFee > 0 ? usd(o.totals.deliveryFee) : "por confirmar"}` : "",
    o.mode === "shipping" ? `Envío: ${o.totals.shippingFee > 0 ? usd(o.totals.shippingFee) : "GRATIS"} (${shippingDetail(o)})` : "",
    `TOTAL: ${usd(o.totals.total)}`,
    o.payment ? `PAGADO EN LÍNEA (Stripe): ${usd(o.payment.amount)}` : "PAGO PENDIENTE (en persona)",
    o.customer.notes ? `\nNotas: ${o.customer.notes}` : "",
  ];
  return lines.filter((l, i, arr) => l !== "" || arr[i - 1] !== "").join("\n");
}
