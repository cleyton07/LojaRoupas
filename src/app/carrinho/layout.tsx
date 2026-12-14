import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sacola de Compras",
  description: "Revise seus itens, aplique cupons de desconto e finalize seu pedido na JJM STORE.",
};

export default function CarrinhoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
