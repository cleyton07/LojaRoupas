import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout Seguro",
  description: "Finalize seu pedido JJM STORE com Pix, Cartão de Crédito ou Boleto Bancário.",
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
