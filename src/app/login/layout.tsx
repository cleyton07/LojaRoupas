import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Entrar ou Cadastrar",
  description: "Acesse sua conta JJM STORE para acompanhar pedidos e endereços.",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
