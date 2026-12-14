import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Instagram, Mail, MapPin, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import { getStoreSettings } from "@/services/settings";
import { formatWhatsAppUrl } from "@/lib/format";

export async function Footer() {
  const settings = await getStoreSettings();
  const waHref = formatWhatsAppUrl(
    settings.whatsappNumber,
    `Olá! Vim pelo site da ${settings.storeName}.`
  );

  return (
    <footer className="relative overflow-hidden border-t border-neutral-800 bg-[var(--color-ink)] text-neutral-300">
      <div className="mx-auto max-w-[1440px] px-4 pt-16 pb-10 sm:px-6 lg:px-10 lg:pt-24">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/images/jjm-logo-white.png"
                alt={settings.storeName}
                width={112}
                height={56}
                className="h-11 w-auto object-contain"
              />
              <span className="font-display text-sm font-bold tracking-[0.28em] text-white">
                {settings.storeName}
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-neutral-400">
              Streetwear masculino contemporâneo. Silhuetas arquitetônicas, tecidos de alta
              gramatura e estética minimalista feita para quem constrói o próprio padrão.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label={`Instagram ${settings.storeName}`}
                className="flex h-11 w-11 items-center justify-center border border-neutral-800 text-neutral-300 transition-colors hover:border-white hover:bg-white hover:text-[var(--color-ink)]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${settings.contactEmail}`}
                aria-label={`E-mail ${settings.storeName}`}
                className="flex h-11 w-11 items-center justify-center border border-neutral-800 text-neutral-300 transition-colors hover:border-white hover:bg-white hover:text-[var(--color-ink)]"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-neutral-500">
              Catálogo
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link href="/shop" className="transition-colors hover:text-white">
                  Todos os Produtos
                </Link>
              </li>
              <li>
                <Link href="/shop?category=oversized" className="transition-colors hover:text-white">
                  Oversized
                </Link>
              </li>
              <li>
                <Link href="/shop?category=camisetas" className="transition-colors hover:text-white">
                  Camisetas
                </Link>
              </li>
              <li>
                <Link href="/shop?category=moletons" className="transition-colors hover:text-white">
                  Moletons
                </Link>
              </li>
              <li>
                <Link href="/shop?category=calcas" className="transition-colors hover:text-white">
                  Calças Cargo
                </Link>
              </li>
              <li>
                <Link href="/shop?category=bermudas" className="transition-colors hover:text-white">
                  Bermudas
                </Link>
              </li>
              <li>
                <Link href="/shop?category=bones" className="transition-colors hover:text-white">
                  Bonés
                </Link>
              </li>
            </ul>
          </div>

          {/* Institutional Links */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-neutral-500">
              Cliente &amp; Marca
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link href="/#manifesto" className="transition-colors hover:text-white">
                  Manifesto {settings.storeName}
                </Link>
              </li>
              <li>
                <Link href="/minha-conta" className="transition-colors hover:text-white">
                  Minha Conta &amp; Pedidos
                </Link>
              </li>
              <li>
                <Link href="/carrinho" className="transition-colors hover:text-white">
                  Sacola de Compras
                </Link>
              </li>
              <li>
                <Link href="/shop?sort=best_sellers" className="transition-colors hover:text-white">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-white">
                  Entrar / Criar Conta
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Operations */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-neutral-500">
              Atendimento &amp; Retirada
            </h3>
            <div className="mt-5 space-y-3 text-sm text-neutral-400">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
                <span>{settings.pickupAddress}</span>
              </p>
              <p>Segunda a Sexta, 09h às 18h</p>
              <p className="text-neutral-200">{settings.contactEmail}</p>
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="inline-block font-mono text-xs text-white underline underline-offset-4 hover:text-neutral-300"
              >
                Atendimento via WhatsApp →
              </a>
              <div className="space-y-1.5 border-t border-neutral-800 pt-3 text-xs text-neutral-400">
                <p className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-neutral-500" />
                  Pedido registrado e confirmado via WhatsApp
                </p>
                <p className="flex items-center gap-2">
                  <RefreshCw className="h-3.5 w-3.5 text-neutral-500" />
                  Primeira troca grátis em até 7 dias
                </p>
                <p className="flex items-center gap-2">
                  <Truck className="h-3.5 w-3.5 text-neutral-500" />
                  Entrega nacional ou Retirada na loja
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-neutral-800/80 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.storeName}. Todos os direitos reservados.
          </p>
          <p className="font-mono uppercase tracking-[0.24em]">NÃO SIGA O PADRÃO.</p>
        </div>

        {/* Giant Architectural Brand Wordmark */}
        <div
          aria-hidden="true"
          className="mt-10 select-none overflow-hidden text-center font-display text-[13vw] font-bold leading-[0.85] tracking-[0.16em] text-white/[0.04]"
        >
          {settings.storeName}
        </div>
      </div>
    </footer>
  );
}
