import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Minha Conta",
  description: "Gerencie seus pedidos, dados pessoais e endereços salvos na JJM STORE.",
};

export default function MinhaContaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
