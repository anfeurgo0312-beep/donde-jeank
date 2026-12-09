import { Suspense } from "react";
import type { Metadata } from "next";
import CheckoutCancel from "@/components/checkout/CheckoutCancel";

export const metadata: Metadata = {
  title: "Pago cancelado · Donde Jeank",
  robots: { index: false, follow: false },
};

// Página de retorno de Stripe Checkout (lee los parámetros de la URL en el navegador)
export default function CheckoutCancelPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutCancel />
    </Suspense>
  );
}
