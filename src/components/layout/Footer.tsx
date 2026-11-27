import React from "react";
import Link from "next/link";
import { Instagram, Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-950 text-neutral-300">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="font-display text-2xl font-bold tracking-[0.28em] text-white"
            >
              SEV7N
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-neutral-400">
              Streetwear masculino contemporâneo. Silhuetas arquitetônicas, tecidos de alta
              gramatura e estética minimalista feita para quem constrói o próprio padrão.
            </p>
            <div className="mt-6 flex items-center gap-4">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram SEV7N"
                className="flex h-9 w-9 items-center justify-center border border-neutral-800 text-neutral-300 transition-colors hover:border-white hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="mailto:contato@sev7n.com.br"
                aria-label="E-mail SEV7N"
                className="flex h-9 w-9 items-center justify-center border border-neutral-800 text-neutral-300 transition-colors hover:border-white hover:text-white"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
              Catálogo
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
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
            </ul>
          </div>

          {/* Institutional Links */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
              Cliente & Marca
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link href="/#manifesto" className="transition-colors hover:text-white">
                  Manifesto SEV7N
                </Link>
              </li>
              <li>
                <Link href="/minha-conta" className="transition-colors hover:text-white">
                  Minha Conta & Pedidos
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
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
              Atendimento
            </h3>
            <div className="mt-4 space-y-3 text-sm text-neutral-400">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" />
                <span>São Paulo — SP, Brasil • Envio nacional com rastreio</span>
              </p>
              <p>Segunda a Sexta, 09h às 18h</p>
              <p className="text-neutral-300">contato@sev7n.com.br</p>
              <div className="pt-2">
                <p className="text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                  Pagamentos Aceitos
                </p>
                <p className="mt-1 text-xs text-neutral-300">
                  PIX • Cartão de Crédito • Boleto Bancário
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-neutral-800/80 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SEV7N STREETWEAR. Todos os direitos reservados.</p>
          <p className="uppercase tracking-[0.18em]">NÃO SIGA O PADRÃO.</p>
        </div>
      </div>
    </footer>
  );
}
