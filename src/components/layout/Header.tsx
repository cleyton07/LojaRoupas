"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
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
  { label: "LANÇAMENTOS", href: "/shop?sort=newest" },
  { label: "OVERSIZED", href: "/shop?category=oversized" },
  { label: "CAMISETAS", href: "/shop?category=camisetas" },
  { label: "MOLETONS", href: "/shop?category=moletons" },
  { label: "SOBRE", href: "/#manifesto" },
];

const QUICK_SEARCH_TERMS = ["Oversized", "Hoodie", "Cargo", "Essential", "Shorts", "Cap"];

const ANNOUNCEMENT_MESSAGES = [
  "FRETE GRÁTIS ACIMA DE R$ 499 • CUPOM SEV7N10 — 10% NO PRIMEIRO PEDIDO",
  "DROP 01 DISPONÍVEL • ALGODÃO PENTEADO 280–420 GSM",
  "PARCELAMENTO EM ATÉ 6X SEM JUROS • APROVAÇÃO IMEDIATA VIA PIX",
];

export function Header() {
  const router = useRouter();
  const { cart, wishlist, settings, openCart, openWishlist, user } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [announcementVisible, setAnnouncementVisible] = useState(true);

  const messages = [
    settings.announcementText,
    ...ANNOUNCEMENT_MESSAGES.slice(1),
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIdx((i) => (i + 1) % ANNOUNCEMENT_MESSAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", onEsc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onEsc);
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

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
      className={`sticky top-0 z-40 border-b transition-shadow duration-300 ${
        scrolled
          ? "border-[var(--color-border)] bg-white/95 shadow-[var(--shadow-subtle)] backdrop-blur-xl"
          : "border-[var(--color-border)] bg-white/90 backdrop-blur-xl"
      }`}
    >
      {/* Top Announcement Bar */}
      {announcementVisible ? (
        <div className="relative overflow-hidden bg-[var(--color-ink)] py-2 text-center">
          <p
            key={announcementIdx}
            className="animate-slide-down px-9 font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-300"
          >
            {messages[announcementIdx].split("•").map((part, i, arr) => (
              <span key={i}>
                {part.trim()}
                {i < arr.length - 1 ? <span className="mx-3 text-neutral-600">•</span> : null}
              </span>
            ))}
          </p>
          <button
            type="button"
            onClick={() => setAnnouncementVisible(false)}
            aria-label="Fechar aviso"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-neutral-500 transition-colors hover:text-white"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : null}

      {/* Main Nav Row */}
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Mobile Left: Hamburger + Search */}
        <div className="flex items-center gap-1 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Abrir menu"
            className="-ml-2 flex h-11 w-11 items-center justify-center text-[var(--color-ink)] transition-opacity hover:opacity-70"
          >
            <Menu className="h-5 w-5 stroke-[1.6]" />
          </button>
        </div>

        {/* Brand Logo */}
        <Link
          href="/"
          aria-label="JJM STORE — Página inicial"
          className="flex items-center gap-2.5 transition-opacity hover:opacity-80"
        >
          <Image
            src="/images/jjm-logo-dark.png"
            alt="JJM STORE"
            width={88}
            height={44}
            priority
            className="h-9 w-auto object-contain sm:h-10"
          />
          <span className="hidden font-display text-xs font-bold tracking-[0.26em] text-[var(--color-ink)] sm:inline">
            STORE
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex xl:gap-9" aria-label="Navegação principal">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="group relative py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--color-ink-secondary)] transition-colors hover:text-[var(--color-ink)]"
            >
              {link.label}
              <span className="absolute inset-x-0 bottom-0 h-[1px] origin-left scale-x-0 bg-[var(--color-ink)] transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Buscar produtos"
            aria-expanded={searchOpen}
            className="flex h-10 w-10 items-center justify-center text-[var(--color-ink)] transition-opacity hover:opacity-60"
          >
            <Search className="h-[18px] w-[18px] stroke-[1.6]" />
          </button>

          {user?.role === "ADMIN" ? (
            <Link
              href="/admin"
              aria-label="Painel Administrativo"
              title="Painel Admin"
              className="hidden items-center gap-1.5 border border-[var(--color-ink)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-white sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              ADMIN
            </Link>
          ) : null}

          <Link
            href={user ? "/minha-conta" : "/login"}
            aria-label={user ? "Minha conta" : "Entrar"}
            className="hidden h-10 items-center gap-2 px-2 text-[var(--color-ink)] transition-opacity hover:opacity-60 sm:inline-flex"
          >
            <User className="h-[18px] w-[18px] stroke-[1.6]" />
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] xl:inline">
              {user ? user.name.split(" ")[0] : "CONTA"}
            </span>
          </Link>

          {/* Wishlist Drawer Trigger */}
          <button
            type="button"
            onClick={openWishlist}
            aria-label={`Favoritos (${wishlist.length})`}
            className="relative flex h-10 w-10 items-center justify-center text-[var(--color-ink)] transition-opacity hover:opacity-60"
          >
            <Heart className="h-[18px] w-[18px] stroke-[1.6]" />
            {wishlist.length > 0 ? (
              <span className="absolute right-0.5 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-accent)] px-1 text-[9px] font-semibold leading-none text-white">
                {wishlist.length}
              </span>
            ) : null}
          </button>

          {/* Cart Drawer Trigger */}
          <button
            type="button"
            onClick={openCart}
            aria-label={`Abrir sacola (${cart.itemCount} itens)`}
            className="relative flex h-10 items-center gap-1.5 px-2 text-[var(--color-ink)] transition-opacity hover:opacity-60"
          >
            <ShoppingBag className="h-[18px] w-[18px] stroke-[1.6]" />
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-ink)] px-1.5 font-mono text-[10px] font-semibold leading-none text-white">
              {cart.itemCount}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen ? (
        <div className="animate-slide-down border-t border-[var(--color-border)] bg-white px-4 py-5 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1440px]">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
              <Search className="h-4 w-4 shrink-0 text-neutral-400" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar camisetas, oversized, cargo, moletons..."
                className="w-full bg-transparent py-2 text-sm text-[var(--color-ink)] placeholder:text-neutral-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 bg-[var(--color-ink)] px-5 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-neutral-800"
              >
                Buscar
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Fechar busca"
                className="flex h-10 w-10 shrink-0 items-center justify-center text-neutral-500 hover:text-[var(--color-ink)]"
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
                  className="border border-[var(--color-border)] px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-[var(--color-ink)] text-white">
            <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-4">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2"
              >
                <Image
                  src="/images/jjm-logo-white.png"
                  alt="JJM STORE"
                  width={80}
                  height={40}
                  className="h-8 w-auto object-contain"
                />
                <span className="font-display text-[11px] font-bold tracking-[0.24em] text-white">
                  STORE
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="flex h-10 w-10 items-center justify-center text-neutral-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-6 py-4">
              <div className="flex flex-col divide-y divide-neutral-800/70">
                {NAV_LINKS.map((link, idx) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-12 items-center justify-between py-3.5 text-sm font-medium uppercase tracking-[0.18em] text-neutral-200 transition-colors hover:text-white"
                  >
                    <span>{link.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-neutral-500">0{idx + 1}</span>
                      <ChevronRight className="h-4 w-4 text-neutral-500" />
                    </div>
                  </Link>
                ))}
              </div>
            </nav>

            <div className="space-y-3 border-t border-neutral-800 px-6 py-5">
              <Link
                href={user ? "/minha-conta" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-10 items-center gap-2.5 text-xs font-medium uppercase tracking-[0.16em] text-neutral-200 hover:text-white"
              >
                <User className="h-4 w-4" />
                {user ? `Minha Conta — ${user.name.split(" ")[0]}` : "Entrar / Cadastrar"}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openWishlist();
                }}
                className="flex min-h-10 w-full items-center justify-between text-xs font-medium uppercase tracking-[0.16em] text-neutral-200 hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <Heart className="h-4 w-4" />
                  Favoritos
                </span>
                {wishlist.length > 0 ? (
                  <span className="font-mono text-[11px] text-neutral-400">
                    ({wishlist.length})
                  </span>
                ) : null}
              </button>
              {user?.role === "ADMIN" ? (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-10 items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Painel Administrativo
                </Link>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openCart();
                }}
                className="flex w-full items-center justify-between border border-neutral-700 px-4 py-3 text-xs font-medium uppercase tracking-[0.16em] text-neutral-200 hover:border-white hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <ShoppingBag className="h-4 w-4" />
                  Sacola
                </span>
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[10px] font-bold text-[var(--color-ink)]">
                  {cart.itemCount}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
