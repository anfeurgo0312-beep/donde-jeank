import { Suspense } from "react";
import type { Metadata } from "next";
import CheckoutSuccess from "@/components/checkout/CheckoutSuccess";

export const metadata: Metadata = {
  title: "Pago recibido · Donde Jeank",
  robots: { index: false, follow: false },
};

// Página de retorno de Stripe Checkout (lee los parámetros de la URL en el navegador)
export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutSuccess />
    </Suspense>
  );
}
