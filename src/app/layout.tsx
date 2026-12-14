import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { WishlistDrawer } from "@/components/cart/WishlistDrawer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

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
    default: "JJM STORE | Streetwear Masculino Premium — Não Siga o Padrão",
    template: "%s | JJM STORE",
  },
  description:
    "JJM STORE é uma marca brasileira de streetwear masculino premium. Modelagens oversized, moletons 420gsm, cargos estruturadas e estética minimalista urbana.",
  keywords: [
    "JJM STORE",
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
    siteName: "JJM STORE",
    title: "JJM STORE — Streetwear Masculino Premium",
    description: "Não siga o padrão. Conheça o DROP 01 da JJM STORE.",
    images: [
      {
        url: "/images/hero-campaign.jpg",
        width: 1400,
        height: 788,
        alt: "JJM STORE Campanha DROP 01",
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
          <WishlistDrawer />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppButton />
        </StoreProvider>
      </body>
    </html>
  );
}
