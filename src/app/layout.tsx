import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SEV7N | Streetwear Masculino Premium — Não Siga o Padrão",
    template: "%s | SEV7N Streetwear",
  },
  description:
    "SEV7N é uma marca brasileira de streetwear masculino premium. Modelagens oversized, moletons 420gsm, cargos estruturadas e estética minimalista urbana.",
  keywords: [
    "SEV7N",
    "streetwear masculino",
    "roupas oversized",
    "moletom premium",
    "calça cargo streetwear",
    "moda urbana masculina",
  ],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    siteName: "SEV7N",
    title: "SEV7N — Streetwear Masculino Premium",
    description: "Não siga o padrão. Conheça o DROP 01 da SEV7N.",
    images: [
      {
        url: "/images/hero-campaign.jpg",
        width: 1400,
        height: 788,
        alt: "SEV7N Campanha DROP 01",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col font-sans">
        <StoreProvider>
          <Header />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
