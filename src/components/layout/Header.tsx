"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  ShieldCheck,
  ArrowRight,
  Heart,
  ChevronRight,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

const NAV_LINKS = [
  { label: "SHOP", href: "/shop" },
  { label: "NOVIDADES", href: "/shop?sort=newest" },
  { label: "CAMISETAS", href: "/shop?category=camisetas" },
  { label: "OVERSIZED", href: "/shop?category=oversized" },
  { label: "MOLETONS", href: "/shop?category=moletons" },
  { label: "SOBRE", href: "/#manifesto" },
];

const QUICK_SEARCH_TERMS = ["Oversized", "Hoodie", "Cargo", "Essential", "Shorts", "Cap"];

const ANNOUNCEMENT_MESSAGES = [
  "FRETE GRÁTIS ACIMA DE R$ 499 • CUPOM SEV7N10 — 10% NO PRIMEIRO PEDIDO",
  "DROP 01 DISPONÍVEL AGORA • ALGODÃO 280–420 GSM • EDIÇÃO LIMITADA",
  "PARCELAMENTO EM ATÉ 6X SEM JUROS • 5% DE DESCONTO NO PIX",
];

export function Header() {
  const router = useRouter();
  const { cart, openCart, user } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [announcementVisible, setAnnouncementVisible] = useState(true);

  /* Scroll-aware solid header */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Rotate announcement messages */
  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIdx((i) => (i + 1) % ANNOUNCEMENT_MESSAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
    setSearchQuery("");
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-shadow duration-300 ${
        scrolled
          ? "bg-white/98 shadow-[0_1px_0_rgba(0,0,0,0.08)] backdrop-blur-xl"
          : "bg-white/90 backdrop-blur-xl border-b border-neutral-200/80"
      }`}
    >
      {/* ── Announcement Bar ─────────────────────────────── */}
      {announcementVisible ? (
        <div className="relative overflow-hidden bg-neutral-950 py-2.5 text-center">
          <p
            key={announcementIdx}
            className="animate-slide-down px-8 font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-neutral-300"
          >
            {ANNOUNCEMENT_MESSAGES[announcementIdx].split("•").map((part, i, arr) => (
              <span key={i}>
                {part.trim()}
                {i < arr.length - 1 && (
                  <span className="mx-3 text-neutral-600">•</span>
                )}
              </span>
            ))}
          </p>
          <button
            type="button"
            onClick={() => setAnnouncementVisible(false)}
            aria-label="Fechar aviso"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-neutral-500 hover:text-white"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : null}

      {/* ── Main Nav Row ───────────────────────────────────── */}
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Mobile: Hamburger */}
        <div className="flex items-center gap-1 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menu"
            className="-ml-2 p-2 text-neutral-950 transition-opacity hover:opacity-70"
          >
            <Menu className="h-5 w-5 stroke-[1.6]" />
          </button>
        </div>

        {/* Logo */}
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-[0.34em] text-neutral-950 transition-opacity hover:opacity-75 sm:text-2xl"
        >
          SEV7N
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex xl:gap-9" aria-label="Navegação principal">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="group relative py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-600 transition-colors hover:text-neutral-950"
            >
              {link.label}
              <span className="absolute inset-x-0 bottom-0 h-[1px] origin-left scale-x-0 bg-neutral-950 transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Buscar produtos"
            className="p-2 text-neutral-900 transition-opacity hover:opacity-60"
          >
            <Search className="h-[18px] w-[18px] stroke-[1.6]" />
          </button>

          {user?.role === "ADMIN" ? (
            <Link
              href="/admin"
              aria-label="Painel Administrativo"
              title="Painel Admin"
              className="hidden items-center gap-1.5 border border-neutral-950 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-950 transition-colors hover:bg-neutral-950 hover:text-white sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              ADMIN
            </Link>
          ) : null}

          <Link
            href={user ? "/minha-conta" : "/login"}
            aria-label={user ? "Minha conta" : "Entrar"}
            className="hidden items-center gap-2 p-1.5 text-neutral-900 transition-opacity hover:opacity-60 sm:inline-flex"
          >
            <User className="h-[18px] w-[18px] stroke-[1.6]" />
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] xl:inline">
              {user ? user.name.split(" ")[0] : "CONTA"}
            </span>
          </Link>

          {/* Wishlist (UI only) */}
          <button
            type="button"
            aria-label="Favoritos"
            className="hidden p-2 text-neutral-900 transition-opacity hover:opacity-60 sm:inline-flex"
          >
            <Heart className="h-[18px] w-[18px] stroke-[1.6]" />
          </button>

          {/* Cart */}
          <button
            type="button"
            onClick={openCart}
            aria-label="Abrir sacola"
            className="relative flex items-center gap-2 p-1.5 text-neutral-950 transition-opacity hover:opacity-60"
          >
            <ShoppingBag className="h-[18px] w-[18px] stroke-[1.6]" />
            {cart.itemCount > 0 ? (
              <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-neutral-950 px-1 text-[10px] font-semibold leading-none text-white">
                {cart.itemCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {/* ── Expandable Search Bar ─────────────────────────── */}
      {searchOpen ? (
        <div className="animate-slide-down border-t border-neutral-200 bg-white px-4 py-5 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1440px]">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
              <Search className="h-4 w-4 shrink-0 text-neutral-400" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar camisetas, oversized, cargo, moletons..."
                className="w-full bg-transparent py-1.5 text-sm text-neutral-950 placeholder:text-neutral-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1.5 bg-neutral-950 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
              >
                Buscar
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Fechar busca"
                className="shrink-0 p-1.5 text-neutral-500 hover:text-neutral-950"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-3">
              <span className="mr-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                Populares:
              </span>
              {QUICK_SEARCH_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    router.push(`/shop?q=${encodeURIComponent(term)}`);
                  }}
                  className="border border-neutral-200 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-neutral-600 transition-colors hover:border-neutral-950 hover:text-neutral-950"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* ── Mobile Drawer ─────────────────────────────────── */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-neutral-950 text-white">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-5">
              <span className="font-display text-lg font-bold tracking-[0.3em]">SEV7N</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="p-1 text-neutral-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Nav */}
            <nav className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex flex-col divide-y divide-neutral-800/60">
                {NAV_LINKS.map((link, idx) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-4 text-sm font-medium uppercase tracking-[0.18em] text-neutral-200 transition-colors hover:text-white"
                  >
                    <span>{link.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-neutral-600">0{idx + 1}</span>
                      <ChevronRight className="h-3.5 w-3.5 text-neutral-600" />
                    </div>
                  </Link>
                ))}
              </div>
            </nav>

            {/* Drawer Footer */}
            <div className="border-t border-neutral-800 px-6 py-5 space-y-3">
              <Link
                href={user ? "/minha-conta" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.16em] text-neutral-200 hover:text-white"
              >
                <User className="h-4 w-4" />
                {user ? `Minha Conta — ${user.name.split(" ")[0]}` : "Entrar / Cadastrar"}
              </Link>
              {user?.role === "ADMIN" ? (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Painel Administrativo
                </Link>
              ) : null}
              <button
                type="button"
                onClick={() => { openCart(); setMobileMenuOpen(false); }}
                className="flex w-full items-center justify-between border border-neutral-700 px-4 py-3 text-xs font-medium uppercase tracking-[0.16em] text-neutral-200 hover:border-white hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <ShoppingBag className="h-4 w-4" />
                  Sacola
                </span>
                {cart.itemCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-neutral-950">
                    {cart.itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
