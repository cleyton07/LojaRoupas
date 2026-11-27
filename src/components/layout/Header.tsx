"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, User, X, ShieldCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const NAV_LINKS = [
  { label: "SHOP", href: "/shop" },
  { label: "NOVIDADES", href: "/shop?sort=newest" },
  { label: "CAMISETAS", href: "/shop?category=camisetas" },
  { label: "OVERSIZED", href: "/shop?category=oversized" },
  { label: "MOLETONS", href: "/shop?category=moletons" },
  { label: "SOBRE", href: "/#manifesto" },
];

export function Header() {
  const router = useRouter();
  const { cart, openCart, user } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/shop");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/95 backdrop-blur-md">
      {/* Top minimal editorial bar */}
      <div className="bg-neutral-950 px-4 py-1.5 text-center text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-200">
        DROP 01 DISPONÍVEL — FRETE GRÁTIS ACIMA DE R$ 499 • CUPOM: SEV7N10
      </div>

      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Mobile Left: Hamburger */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menu"
            className="-ml-2 p-2 text-neutral-950 transition-opacity hover:opacity-70"
          >
            <Menu className="h-5 w-5 stroke-[1.75]" />
          </button>
        </div>

        {/* Brand Logo */}
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-[0.28em] text-neutral-950 transition-opacity hover:opacity-80 sm:text-2xl"
        >
          SEV7N
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegação principal">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-700 transition-colors hover:text-neutral-950"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Actions: Search, Account, Cart */}
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Buscar produtos"
            className="p-1.5 text-neutral-900 transition-opacity hover:opacity-65"
          >
            <Search className="h-[18px] w-[18px] stroke-[1.75]" />
          </button>

          {user?.role === "ADMIN" ? (
            <Link
              href="/admin"
              aria-label="Painel Administrativo"
              title="Painel Admin"
              className="hidden items-center gap-1 border border-neutral-900 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-neutral-950 transition-colors hover:bg-neutral-950 hover:text-white sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              ADMIN
            </Link>
          ) : null}

          <Link
            href={user ? "/minha-conta" : "/login"}
            aria-label={user ? "Minha conta" : "Entrar"}
            className="hidden items-center gap-1.5 p-1.5 text-neutral-900 transition-opacity hover:opacity-65 sm:inline-flex"
          >
            <User className="h-[18px] w-[18px] stroke-[1.75]" />
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.15em] xl:inline">
              {user ? user.name.split(" ")[0] : "CONTA"}
            </span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label="Abrir sacola"
            className="relative flex items-center gap-1.5 p-1.5 text-neutral-950 transition-opacity hover:opacity-65"
          >
            <ShoppingBag className="h-[18px] w-[18px] stroke-[1.75]" />
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-neutral-950 px-1 text-[10px] font-semibold text-white">
              {cart.itemCount}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen ? (
        <div className="border-t border-neutral-200 bg-white px-4 py-3 sm:px-6 lg:px-10">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-[1440px] items-center gap-3"
          >
            <Search className="h-4 w-4 text-neutral-400" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar camisetas, oversized, cargo, moletons..."
              className="w-full bg-transparent py-1 text-sm text-neutral-950 placeholder:text-neutral-400 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-neutral-950 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.15em] text-white hover:bg-neutral-800"
            >
              Buscar
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Fechar busca"
              className="p-1 text-neutral-500 hover:text-neutral-950"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : null}

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between bg-white p-6">
            <div>
              <div className="mb-8 flex items-center justify-between border-b border-neutral-200 pb-4">
                <span className="font-display text-lg font-bold tracking-[0.26em]">
                  SEV7N
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Fechar menu"
                  className="p-1 text-neutral-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex flex-col gap-5">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-display text-base font-medium uppercase tracking-[0.18em] text-neutral-900"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="border-t border-neutral-200 pt-5 space-y-3">
              <Link
                href={user ? "/minha-conta" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.16em] text-neutral-900"
              >
                <User className="h-4 w-4" />
                {user ? `Minha Conta (${user.name.split(" ")[0]})` : "Entrar / Cadastrar"}
              </Link>
              {user?.role === "ADMIN" ? (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-900"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Painel Administrativo
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
